import { createHmac, randomBytes, randomInt, scryptSync, timingSafeEqual } from "node:crypto"
import { ownerSigningKey } from "../auth/isolation.ts"
import { demoFixtureEnabled } from "./fixture-mode.ts"

export const PASSCODE_LIMIT = 5
export const PASSCODE_WINDOW_MS = 15 * 60 * 1000
export const OWNER_ACCESS_MS = 7 * 24 * 60 * 60 * 1000
const KEY_LEN = 32

export type OwnerSession = {
  profileId: string
  slug: string
  accessId: string
  exp: number
}

export type OwnerAccessGate = {
  profileId: string
  codeHash: string
  expiresAt: string
  revokedAt: string | null
}

export function ownerSecretReady(secret: string | null | undefined): secret is string {
  return Boolean(secret && secret.trim().length >= 16)
}

/** The real secret when it is set. Fixture mode has a stand-in so local screens can sign in. */
export function resolveOwnerSecret() {
  if (demoFixtureEnabled()) return "fixture-owner-secret"
  const set = ownerSigningKey()
  return ownerSecretReady(set) ? set : null
}

export function createPasscode() {
  return randomInt(0, 1_000_000).toString().padStart(6, "0")
}

export function normalizePasscode(code: string) {
  return code.replace(/\D/g, "").slice(0, 6)
}

/** Hash only. The 6-digit code is not recoverable from this string. */
export function hashPasscode(code: string, secret: string) {
  const salt = randomBytes(16)
  const hash = scryptSync(passcodeMaterial(code, secret), salt, KEY_LEN)
  return `scrypt$${salt.toString("base64url")}$${hash.toString("base64url")}`
}

export function verifyPasscode(code: string, stored: string, secret: string) {
  const [kind, salt, hash] = stored.split("$")
  if (kind !== "scrypt" || !salt || !hash) return false
  let saltBuf: Buffer
  let hashBuf: Buffer
  try {
    saltBuf = Buffer.from(salt, "base64url")
    hashBuf = Buffer.from(hash, "base64url")
  } catch {
    return false
  }
  if (saltBuf.length < 8 || hashBuf.length !== KEY_LEN) return false
  const next = scryptSync(passcodeMaterial(code, secret), saltBuf, KEY_LEN)
  return timingSafeEqual(next, hashBuf)
}

function passcodeMaterial(code: string, secret: string) {
  return createHmac("sha256", secret).update(normalizePasscode(code)).digest()
}

export function accessAllows(access: { expiresAt: string; revokedAt: string | null }, now: number) {
  if (access.revokedAt) return "revoked" as const
  const exp = Date.parse(access.expiresAt)
  if (!Number.isFinite(exp) || exp <= now) return "expired" as const
  return "ok" as const
}

/** Cookie expiry is the access expiry, and never later than seven days from now. */
export function sessionExpiry(accessExpiresAt: number, now: number) {
  return Math.min(accessExpiresAt, now + OWNER_ACCESS_MS)
}

export function signOwnerSession(session: OwnerSession, secret: string) {
  const body = Buffer.from(JSON.stringify(session)).toString("base64url")
  const sig = createHmac("sha256", secret).update(body).digest("base64url")
  return `${body}.${sig}`
}

export function readOwnerSession(token: string, secret: string, now: number): OwnerSession | null {
  const dot = token.indexOf(".")
  if (dot <= 0) return null
  const body = token.slice(0, dot)
  const sig = token.slice(dot + 1)
  if (!body || !sig || token.slice(dot + 1).includes(".")) return null
  const expected = createHmac("sha256", secret).update(body).digest("base64url")
  const left = Buffer.from(sig)
  const right = Buffer.from(expected)
  if (left.length !== right.length || !timingSafeEqual(left, right)) return null
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as Partial<OwnerSession>
    if (!payload || typeof payload.profileId !== "string" || typeof payload.slug !== "string") return null
    if (typeof payload.accessId !== "string" || typeof payload.exp !== "number") return null
    if (!Number.isFinite(payload.exp) || payload.exp <= now) return null
    return { profileId: payload.profileId, slug: payload.slug, accessId: payload.accessId, exp: payload.exp }
  } catch {
    return null
  }
}

export function canReadProfile(
  session: { profileId: string; slug: string; exp: number } | null,
  profile: { id: string; slug: string },
  now: number,
) {
  if (!session) return false
  if (session.exp <= now) return false
  return session.profileId === profile.id && session.slug === profile.slug
}

export function rateLimitDecision(failures: readonly number[], now: number) {
  const recent = failures.filter((at) => now - at < PASSCODE_WINDOW_MS && now - at >= 0)
  if (recent.length >= PASSCODE_LIMIT) {
    const oldest = Math.min(...recent)
    return { ok: false as const, retryAt: oldest + PASSCODE_WINDOW_MS }
  }
  return { ok: true as const }
}

export function failuresFor(
  attempts: readonly { slug: string; ipHash: string; at: number }[],
  slug: string,
  ipHash: string,
  now: number,
) {
  return attempts.filter((item) => item.slug === slug && item.ipHash === ipHash && now - item.at < PASSCODE_WINDOW_MS).map((item) => item.at)
}

export function authorizePasscode(input: {
  code: string
  access: OwnerAccessGate | null
  secret: string
  failures: readonly number[]
  now: number
  requestedProfileId: string
}) {
  if (!rateLimitDecision(input.failures, input.now).ok) return { ok: false as const, reason: "locked" as const }
  if (!input.access) return { ok: false as const, reason: "missing" as const }
  if (input.access.profileId !== input.requestedProfileId) return { ok: false as const, reason: "wrong_profile" as const }
  const gate = accessAllows(input.access, input.now)
  if (gate !== "ok") return { ok: false as const, reason: gate }
  if (!verifyPasscode(input.code, input.access.codeHash, input.secret)) return { ok: false as const, reason: "mismatch" as const }
  return { ok: true as const }
}

export function hashIp(ip: string, secret: string) {
  return createHmac("sha256", secret).update(ip.slice(0, 80)).digest("hex")
}

export function isOwnerSlug(value: string) {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length <= 48
}

export function ownerCookieOptions(slug: string, exp: number, secure: boolean) {
  return {
    httpOnly: true as const,
    secure,
    sameSite: "lax" as const,
    path: `/o/${slug}`,
    expires: new Date(exp),
  }
}

export function clientIp(forwardedFor: string | null, realIp: string | null) {
  const forwarded = forwardedFor?.split(",")[0]?.trim()
  return (forwarded || realIp || "unknown").slice(0, 80)
}
