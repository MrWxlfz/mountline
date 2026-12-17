"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { authorizePasscode, isOwnerSlug, resolveOwnerSecret, sessionExpiry, signOwnerSession } from "@/lib/demo/owner-access"
import { clearOwnerCookie, requestIpHash, writeOwnerCookie } from "@/lib/demo/owner-session"
import { authorizeInvite, hashInviteToken, INVITE_TOKEN_RE } from "@/lib/demo/invite-token"
import { openOwner } from "@/lib/demo/owner-gate"
import { ownsCallback } from "@/lib/workspaces/scope"
import { liveCallFromRecord } from "@/lib/demo/sample-data"
import { applyOwnerSettings } from "@/lib/demo/owner-settings"
import { emailOwnerSupport } from "@/lib/demo/support-mail"
import { supportWithinLimit } from "@/lib/demo/support"
import { accessByTokenHash, auditOwner, countSupportMessages, currentOwnerAccess, getProfileBySlug, insertSupportMessage, listProfileCalls, markOwnerFirstSeen, ownerFailureTimes, recordOwnerFailure, saveOwnerSettings, setLeadDone, setPaused } from "@/lib/demo/store"

export async function submitOwnerPasscode(slug: string, code: string) {
  const secret = resolveOwnerSecret()
  if (!secret) return { ok: false as const, error: "This link isn't ready yet." }
  const profile = await getProfileBySlug(slug)
  if (!profile.ok || !profile.data.slug || profile.data.profile.status === "archived") return { ok: false as const, error: "This link isn't active." }
  const ipHash = await requestIpHash()
  if (!ipHash) return { ok: false as const, error: "This link isn't ready yet." }
  const now = Date.now()
  const failures = await ownerFailureTimes(slug, ipHash, now)
  const access = await currentOwnerAccess(profile.data.id)
  const row = access.ok ? access.data : null
  const decision = authorizePasscode({
    code,
    access: row
      ? { profileId: row.profileId, codeHash: row.codeHash, expiresAt: row.expiresAt, revokedAt: row.revokedAt }
      : null,
    secret,
    failures,
    now,
    requestedProfileId: profile.data.id,
  })
  if (!decision.ok) {
    if (decision.reason === "mismatch") await recordOwnerFailure(slug, ipHash)
    if (decision.reason === "mismatch" || decision.reason === "locked") {
      void auditOwner(`owner:${slug}`, "owner.sign_in.failure", profile.data.id, { reason: decision.reason })
    }
    return { ok: false as const, error: passcodeError(decision.reason) }
  }
  if (!row) return { ok: false as const, error: "This link isn't active." }
  const exp = sessionExpiry(Date.parse(row.expiresAt), now)
  const token = signOwnerSession({ profileId: profile.data.id, slug: profile.data.slug, accessId: row.id, exp }, secret)
  await writeOwnerCookie(profile.data.slug, token, exp)
  void auditOwner(`owner:${slug}`, "owner.sign_in.success", profile.data.id, null)
  revalidatePath(`/o/${slug}`)
  return { ok: true as const }
}

export async function setOwnerPause(slug: string, paused: boolean) {
  const opened = await openOwner(slug)
  if (!opened || typeof paused !== "boolean") return { ok: false as const, error: "Sign in again." }
  const saved = await setPaused(opened.scope.id, paused, `owner:${opened.scope.id}`)
  if (!saved.ok) return { ok: false as const, error: saved.error }
  void auditOwner(`owner:${opened.scope.id}`, paused ? "owner.pause" : "owner.resume", opened.scope.id, null)
  revalidatePath(`/o/${slug}`)
  return { ok: true as const, paused }
}

export async function completeOwnerIntro(slug: string) {
  const opened = await ownerContext(slug)
  if (!opened) return { ok: false as const }
  await markOwnerFirstSeen(opened.accessId)
  return { ok: true as const }
}

export async function sendOwnerSupport(slug: string, message: string) {
  const text = message.trim()
  if (!text || text.length > 1000) return { ok: false as const, error: "Keep the note under 1000 characters." }
  const opened = await ownerContext(slug)
  if (!opened) return { ok: false as const, error: "Sign in again." }
  const recent = await countSupportMessages(opened.profileId, Date.now())
  if (!supportWithinLimit(recent)) {
    return { ok: false as const, error: "You've sent a few notes this hour. Email hello@mountline.dev and we'll see it." }
  }
  const saved = await insertSupportMessage({ profileId: opened.profileId, slug, message: text })
  if (!saved.ok) return { ok: false as const, error: saved.error }
  try {
    await emailOwnerSupport({ shop: opened.shop, slug, message: text })
  } catch {
    // The note is stored. A missing mailbox should not look like a failure.
  }
  return { ok: true as const }
}

export async function exchangeOwnerInvite(slug: string, token: string) {
  const secret = resolveOwnerSecret()
  if (!secret || !isOwnerSlug(slug)) return { ok: false as const, error: "This link isn't ready yet." }
  const profile = await getProfileBySlug(slug)
  if (!profile.ok || !profile.data.slug || profile.data.profile.status === "archived") return { ok: false as const, error: "This link isn't active." }
  const ipHash = await requestIpHash()
  if (!ipHash) return { ok: false as const, error: "This link isn't ready yet." }
  const now = Date.now()
  const failures = await ownerFailureTimes(`invite:${slug}`, ipHash, now)
  const hashed = INVITE_TOKEN_RE.test(token) ? hashInviteToken(token) : ""
  const found = hashed ? await accessByTokenHash(hashed) : { ok: true as const, data: null }
  const row = found.ok ? found.data : null
  const decision = authorizeInvite({
    token,
    access: row
      ? {
          tokenHash: row.tokenHash,
          profileId: row.profileId,
          slug: profile.data.slug,
          expiresAt: row.expiresAt,
          revokedAt: row.revokedAt,
        }
      : null,
    failures,
    now,
    requestedSlug: profile.data.slug,
    requestedProfileId: profile.data.id,
  })
  if (!decision.ok) {
    if (decision.reason === "mismatch" || decision.reason === "missing" || decision.reason === "wrong_shop") {
      await recordOwnerFailure(`invite:${slug}`, ipHash)
    }
    void auditOwner(`owner:${slug}`, "owner.invite.failure", profile.data.id, { reason: decision.reason })
    return { ok: false as const, error: inviteError(decision.reason) }
  }
  if (!row || row.profileId !== profile.data.id) return { ok: false as const, error: "This link isn't active." }
  const exp = sessionExpiry(Date.parse(row.expiresAt), now)
  const session = signOwnerSession({ profileId: profile.data.id, slug: profile.data.slug, accessId: row.id, exp }, secret)
  await writeOwnerCookie(profile.data.slug, session, exp)
  void auditOwner(`owner:${slug}`, "owner.invite.exchange", profile.data.id, null)
  revalidatePath(`/o/${slug}`)
  redirect(`/o/${slug}`)
}

export async function saveOwnerReceptionist(slug: string, patch: unknown, revision: string) {
  const opened = await openOwner(slug)
  if (!opened) return { ok: false as const, error: "Sign in again." }
  if (revision !== opened.profile.updatedAt) {
    return { ok: false as const, error: "The workspace changed. Refresh before saving these settings." }
  }
  const applied = applyOwnerSettings(opened.profile.profile, patch)
  if (!applied.ok) return { ok: false as const, error: applied.error }
  const saved = await saveOwnerSettings(opened.scope.id, applied.profile, applied.app, `owner:${opened.scope.id}`, revision)
  if (!saved.ok) return { ok: false as const, error: saved.error }
  revalidatePath(`/o/${slug}`)
  return { ok: true as const }
}

export async function setOwnerLead(slug: string, leadId: string, done: boolean) {
  const opened = await openOwner(slug)
  if (!opened) return { ok: false as const, error: "Sign in again." }
  const calls = await listProfileCalls(opened.scope.id)
  const record = calls.ok && calls.data.find(row => row.id === leadId)
  if (!record || typeof done !== "boolean") return { ok: false as const, error: "This callback is unavailable." }
  const call = liveCallFromRecord(record)
  if (!ownsCallback(opened.scope, {
    namespace: "sales", workspaceId: record.profileId, id: record.id,
    complete: call.source === "line", followUp: call.kind === "message" || call.kind === "transferred",
  }, leadId)) return { ok: false as const, error: "This callback is unavailable." }
  const saved = await setLeadDone(opened.scope.id, leadId, done, `owner:${opened.scope.id}`)
  if (!saved.ok) return { ok: false as const, error: saved.error }
  revalidatePath(`/o/${slug}`, "layout")
  return { ok: true as const, doneIds: saved.data.doneLeadIds }
}

export async function signOutOwner(slug: string) {
  await clearOwnerCookie(slug)
  revalidatePath(`/o/${slug}`)
  return { ok: true as const }
}

async function ownerContext(slug: string) {
  const opened = await openOwner(slug)
  return opened ? { profileId: opened.scope.id, accessId: opened.scope.grantId, shop: opened.profile.profile.businessName } : null
}

function inviteError(reason: "locked" | "missing" | "expired" | "revoked" | "wrong_shop" | "mismatch") {
  if (reason === "locked") return "Too many tries. Wait a few minutes and try again."
  if (reason === "expired") return "This link has expired."
  if (reason === "revoked") return "This link was turned off."
  return "This link isn't active."
}

function passcodeError(reason: "locked" | "missing" | "expired" | "revoked" | "wrong_profile" | "mismatch") {
  if (reason === "locked") return "Too many tries. Wait a few minutes and try again."
  if (reason === "expired") return "This link has expired."
  if (reason === "revoked") return "This link was turned off."
  if (reason === "mismatch") return "That code didn't match."
  return "This link isn't active."
}
