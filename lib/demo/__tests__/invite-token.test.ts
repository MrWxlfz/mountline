import assert from "node:assert/strict"
import test from "node:test"
import { FIXTURE_INVITE_TOKEN } from "../fixture-owner.ts"
import {
  INVITE_TOKEN_RE,
  authorizeInvite,
  createInviteToken,
  hashInviteToken,
  inviteTokenMatches,
  ownerInviteUrl,
} from "../invite-token.ts"
import { OWNER_ACCESS_MS } from "../owner-access.ts"

const now = Date.parse("2026-12-15T18:00:00.000Z")

function row(token: string) {
  return {
    tokenHash: hashInviteToken(token),
    profileId: "profile-a",
    slug: "keller-family-dental",
    expiresAt: new Date(now + OWNER_ACCESS_MS).toISOString(),
    revokedAt: null,
  }
}

test("an invite token is long, and only its hash is comparable", () => {
  const token = createInviteToken()
  assert.equal(INVITE_TOKEN_RE.test(token), true)
  assert.equal(INVITE_TOKEN_RE.test(FIXTURE_INVITE_TOKEN), true)
  const hash = hashInviteToken(token)
  assert.equal(hash.includes(token), false)
  assert.equal(inviteTokenMatches(token, hash), true)
  assert.equal(inviteTokenMatches(createInviteToken(), hash), false)
  assert.match(ownerInviteUrl("keller-family-dental", token), new RegExp(`/o/keller-family-dental/i/${token}$`))
})

test("a preview check does not accept a bad, expired, or revoked token", () => {
  const token = FIXTURE_INVITE_TOKEN
  const access = row(token)
  assert.equal(authorizeInvite({ token, access, failures: [], now, requestedSlug: access.slug, requestedProfileId: access.profileId }).ok, true)
  assert.equal(
    authorizeInvite({ token: "short", access, failures: [], now, requestedSlug: access.slug, requestedProfileId: access.profileId }).ok,
    false,
  )
  const expired = authorizeInvite({
    token,
    access: { ...access, expiresAt: new Date(now - 1000).toISOString() },
    failures: [],
    now,
    requestedSlug: access.slug,
    requestedProfileId: access.profileId,
  })
  assert.equal(expired.ok, false)
  if (!expired.ok) assert.equal(expired.reason, "expired")
  const revoked = authorizeInvite({
    token,
    access: { ...access, revokedAt: new Date(now - 1000).toISOString() },
    failures: [],
    now,
    requestedSlug: access.slug,
    requestedProfileId: access.profileId,
  })
  assert.equal(revoked.ok, false)
  if (!revoked.ok) assert.equal(revoked.reason, "revoked")
  const locked = authorizeInvite({
    token,
    access,
    failures: [0, 1, 2, 3, 4].map((item) => now - item * 1000),
    now,
    requestedSlug: access.slug,
    requestedProfileId: access.profileId,
  })
  assert.equal(locked.ok, false)
  if (!locked.ok) assert.equal(locked.reason, "locked")
})
