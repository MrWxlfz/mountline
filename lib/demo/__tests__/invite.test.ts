import assert from "node:assert/strict"
import test from "node:test"
import { ownerAccessLabel, ownerInviteMessage, ownerShortName } from "../invite.ts"
import { supportWithinLimit } from "../support.ts"

test("the share message carries the shop, link, code, expiry, and home-screen line", () => {
  const text = ownerInviteMessage({
    shop: "Keller Family Dental",
    slug: "keller-family-dental",
    code: "142857",
    expiresAt: "2026-12-22T18:00:00.000Z",
  })
  assert.match(text, /^Keller Family Dental/)
  assert.match(text, /https:\/\/mountline\.dev\/o\/keller-family-dental/)
  assert.match(text, /142857/)
  assert.match(text, /Dec 22, 2026/)
  assert.match(text, /Add it to your Home Screen\.$/)
})

test("a long shop name shortens to a word that fits a home-screen title", () => {
  assert.equal(ownerShortName("Keller"), "Keller")
  assert.equal(ownerShortName("Keller Family Dental"), "Keller")
  assert.equal(ownerShortName("International Automotive"), "Mountline")
})

test("access status reads active, expired, or revoked", () => {
  const now = Date.parse("2026-12-15T18:00:00.000Z")
  assert.equal(ownerAccessLabel(null, now), "No code yet")
  assert.equal(ownerAccessLabel({ expiresAt: "2026-12-22T18:00:00.000Z", revokedAt: null }, now), "Active · expires in 7d")
  assert.equal(ownerAccessLabel({ expiresAt: "2026-12-15T12:00:00.000Z", revokedAt: null }, now), "Expired")
  assert.equal(ownerAccessLabel({ expiresAt: "2026-12-22T18:00:00.000Z", revokedAt: "2026-12-15T12:00:00.000Z" }, now), "Revoked")
})

test("a sixth support note in the same hour is refused", () => {
  assert.equal(supportWithinLimit(0), true)
  assert.equal(supportWithinLimit(4), true)
  assert.equal(supportWithinLimit(5), false)
})
