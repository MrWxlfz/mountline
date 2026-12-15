import assert from "node:assert/strict"
import test from "node:test"
import {
  OWNER_ACCESS_MS,
  accessAllows,
  authorizePasscode,
  canReadProfile,
  failuresFor,
  hashPasscode,
  ownerCookieOptions,
  rateLimitDecision,
  readOwnerSession,
  sessionExpiry,
  signOwnerSession,
  verifyPasscode,
  PASSCODE_WINDOW_MS,
} from "../owner-access.ts"
import { chicagoGreeting, daysRemaining, minutesUsed } from "../owner-copy.ts"

const secret = "owner-session-secret-test"
const now = Date.parse("2026-12-15T18:00:00.000Z")

function access(overrides: Partial<{ expiresAt: string; revokedAt: string | null; profileId: string; code: string }> = {}) {
  const code = overrides.code ?? "142857"
  return {
    profileId: overrides.profileId ?? "profile-a",
    codeHash: hashPasscode(code, secret),
    expiresAt: overrides.expiresAt ?? new Date(now + OWNER_ACCESS_MS).toISOString(),
    revokedAt: overrides.revokedAt ?? null,
    code,
  }
}

test("a wrong code fails, and the stored value is only a hash", () => {
  const row = access()
  assert.equal(row.codeHash.startsWith("scrypt$"), true)
  assert.notEqual(row.codeHash, row.code)
  assert.equal(verifyPasscode(row.code, row.codeHash, secret), true)
  assert.equal(verifyPasscode("000000", row.codeHash, secret), false)
  assert.equal(verifyPasscode(row.code, row.codeHash, "another-owner-secret"), false)
  const decision = authorizePasscode({
    code: "000000",
    access: row,
    secret,
    failures: [],
    now,
    requestedProfileId: row.profileId,
  })
  assert.deepEqual(decision, { ok: false, reason: "mismatch" })
})

test("expired and revoked access is refused even with the right code", () => {
  const expired = access({ expiresAt: new Date(now - 1000).toISOString() })
  assert.equal(accessAllows(expired, now), "expired")
  assert.deepEqual(
    authorizePasscode({ code: expired.code, access: expired, secret, failures: [], now, requestedProfileId: expired.profileId }),
    { ok: false, reason: "expired" },
  )
  const revoked = access({ revokedAt: new Date(now - 1000).toISOString() })
  assert.equal(accessAllows(revoked, now), "revoked")
  assert.deepEqual(
    authorizePasscode({ code: revoked.code, access: revoked, secret, failures: [], now, requestedProfileId: revoked.profileId }),
    { ok: false, reason: "revoked" },
  )
})

test("five failures in fifteen minutes lock the next try", () => {
  const failures = [0, 1, 2, 3, 4].map((item) => now - item * 1000)
  assert.equal(rateLimitDecision(failures, now).ok, false)
  assert.equal(rateLimitDecision(failures.slice(0, 4), now).ok, true)
  const stale = [now - PASSCODE_WINDOW_MS - 1000]
  assert.equal(rateLimitDecision([...stale, ...failures.slice(0, 4)], now).ok, true)
  const row = access()
  assert.deepEqual(
    authorizePasscode({ code: row.code, access: row, secret, failures, now, requestedProfileId: row.profileId }),
    { ok: false, reason: "locked" },
  )
  const otherShop = failuresFor(
    [
      ...failures.map((at) => ({ slug: "other", ipHash: "ip", at })),
      { slug: "shop", ipHash: "ip", at: now - 1000 },
    ],
    "shop",
    "ip",
    now,
  )
  assert.deepEqual(otherShop, [now - 1000])
})

test("a session for one shop cannot read another, and it cannot outlive the access", () => {
  const exp = sessionExpiry(now + 2 * 24 * 60 * 60 * 1000, now)
  assert.equal(exp, now + 2 * 24 * 60 * 60 * 1000)
  assert.equal(sessionExpiry(now + 10 * 24 * 60 * 60 * 1000, now), now + OWNER_ACCESS_MS)
  const token = signOwnerSession({ profileId: "profile-a", slug: "shop-a", accessId: "access-1", exp }, secret)
  const session = readOwnerSession(token, secret, now)
  assert.equal(canReadProfile(session, { id: "profile-a", slug: "shop-a" }, now), true)
  assert.equal(canReadProfile(session, { id: "profile-b", slug: "shop-b" }, now), false)
  assert.equal(canReadProfile(session, { id: "profile-a", slug: "shop-b" }, now), false)
  assert.equal(readOwnerSession(token, "another-owner-secret", now), null)
  assert.equal(readOwnerSession(token, secret, exp + 1), null)
  const row = access({ profileId: "profile-a" })
  assert.deepEqual(
    authorizePasscode({ code: row.code, access: row, secret, failures: [], now, requestedProfileId: "profile-b" }),
    { ok: false, reason: "wrong_profile" },
  )
  const cookie = ownerCookieOptions("shop-a", exp, true)
  assert.equal(cookie.httpOnly, true)
  assert.equal(cookie.secure, true)
  assert.equal(cookie.sameSite, "lax")
  assert.equal(cookie.path, "/o/shop-a")
  assert.equal(cookie.expires.getTime(), exp)
})

test("the owner greeting follows Chicago time, and the trial meter counts real durations", () => {
  assert.equal(chicagoGreeting(new Date("2026-12-15T15:00:00.000Z"), "Jordan"), "Good morning, Jordan")
  assert.equal(chicagoGreeting(new Date("2026-12-15T18:30:00.000Z"), "Jordan"), "Good afternoon, Jordan")
  assert.equal(chicagoGreeting(new Date("2026-12-16T02:30:00.000Z"), ""), "Good evening, there")
  assert.equal(daysRemaining("2026-12-15T18:00:00.000Z", now), 7)
  assert.equal(daysRemaining("2026-12-10T18:00:00.000Z", now), 2)
  assert.equal(daysRemaining("2026-12-01T18:00:00.000Z", now), 0)
  assert.equal(minutesUsed([30_000, 90_000, null]), 2)
  assert.equal(minutesUsed([60 * 60_000, 30 * 60_000]), 60)
})
