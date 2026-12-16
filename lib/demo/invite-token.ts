import { createHash, randomBytes, timingSafeEqual } from "node:crypto"
import { accessAllows, rateLimitDecision } from "./owner-access.ts"

/** 32 bytes, base64url. Long enough that a guess is not a strategy. */
export const INVITE_TOKEN_RE = /^[A-Za-z0-9_-]{43}$/

export function createInviteToken() {
  return randomBytes(32).toString("base64url")
}

/** Deterministic so a link can be looked up. The raw token is never stored. */
export function hashInviteToken(token: string) {
  return createHash("sha256").update(token).digest("hex")
}

export function inviteTokenMatches(token: string, storedHash: string) {
  if (!INVITE_TOKEN_RE.test(token) || !/^[a-f0-9]{64}$/.test(storedHash)) return false
  const left = Buffer.from(hashInviteToken(token), "hex")
  const right = Buffer.from(storedHash, "hex")
  return left.length === right.length && timingSafeEqual(left, right)
}

export function ownerInviteUrl(slug: string, token: string) {
  return `https://mountline.dev/o/${slug}/i/${token}`
}

export type InviteAccess = {
  tokenHash: string | null
  profileId: string
  slug: string
  expiresAt: string
  revokedAt: string | null
}

export type InviteDecision =
  | { ok: true }
  | { ok: false; reason: "locked" | "missing" | "expired" | "revoked" | "wrong_shop" | "mismatch" }

/**
 * Pure. Reading a link, including an unfurl, must not call this in a way that writes.
 * Exchange is a separate POST. A token stays valid until it expires, is revoked, or is rotated.
 */
export function authorizeInvite(input: {
  token: string
  access: InviteAccess | null
  failures: readonly number[]
  now: number
  requestedSlug: string
  requestedProfileId: string
}): InviteDecision {
  if (!rateLimitDecision(input.failures, input.now).ok) return { ok: false, reason: "locked" }
  if (!input.access?.tokenHash) return { ok: false, reason: "missing" }
  if (input.access.slug !== input.requestedSlug || input.access.profileId !== input.requestedProfileId) {
    return { ok: false, reason: "wrong_shop" }
  }
  const gate = accessAllows(input.access, input.now)
  if (gate !== "ok") return { ok: false, reason: gate }
  if (!inviteTokenMatches(input.token, input.access.tokenHash)) return { ok: false, reason: "mismatch" }
  return { ok: true }
}
