"use server"

import { revalidatePath } from "next/cache"
import { accessAllows, authorizePasscode, canReadProfile, resolveOwnerSecret, sessionExpiry, signOwnerSession } from "@/lib/demo/owner-access"
import { readOwnerCookie, requestIpHash, writeOwnerCookie } from "@/lib/demo/owner-session"
import { auditOwner, currentOwnerAccess, getProfileBySlug, ownerFailureTimes, recordOwnerFailure, setPaused } from "@/lib/demo/store"

export async function submitOwnerPasscode(slug: string, code: string) {
  const secret = resolveOwnerSecret()
  if (!secret) return { ok: false as const, error: "This link isn't ready yet." }
  const profile = await getProfileBySlug(slug)
  if (!profile.ok || !profile.data.slug) return { ok: false as const, error: "This link isn't active." }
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
  const session = await readOwnerCookie(slug)
  const profile = await getProfileBySlug(slug)
  if (!session || !profile.ok || !profile.data.slug) return { ok: false as const, error: "Sign in again." }
  if (!canReadProfile(session, { id: profile.data.id, slug: profile.data.slug }, Date.now())) {
    return { ok: false as const, error: "Sign in again." }
  }
  const access = await currentOwnerAccess(profile.data.id)
  if (!access.ok || !access.data || access.data.id !== session.accessId || accessAllows(access.data, Date.now()) !== "ok") {
    return { ok: false as const, error: "This link isn't active." }
  }
  const saved = await setPaused(profile.data.id, paused, `owner:${profile.data.id}`)
  if (!saved.ok) return { ok: false as const, error: saved.error }
  void auditOwner(`owner:${profile.data.id}`, paused ? "owner.pause" : "owner.resume", profile.data.id, null)
  revalidatePath(`/o/${slug}`)
  return { ok: true as const, paused }
}

function passcodeError(reason: "locked" | "missing" | "expired" | "revoked" | "wrong_profile" | "mismatch") {
  if (reason === "locked") return "Too many tries. Wait a few minutes and try again."
  if (reason === "expired") return "This link has expired."
  if (reason === "revoked") return "This link was turned off."
  if (reason === "mismatch") return "That code didn't match."
  return "This link isn't active."
}
