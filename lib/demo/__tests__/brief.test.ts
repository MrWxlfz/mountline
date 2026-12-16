import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import test from "node:test"
import { BRIEF_CAP, composeBusinessBrief, NEUTRAL_BUSINESS_NAME, shopGreeting } from "../brief.ts"
import { fixtureProfiles } from "../fixture.ts"
import { lineIsLive, lineState } from "../line.ts"
import { newDemoDraft, validateDemoProfile } from "../schema.ts"

test("the shop greeting names the business and keeps the AI and recording disclosure", () => {
  const greeting = shopGreeting("Keller Family Dental")
  assert.equal(greeting, "Hi, this is Sam, an AI receptionist for Keller Family Dental. This call is recorded.")
  assert.match(greeting, /AI receptionist/)
  assert.match(greeting, /recorded/)
})

test("the brief is deterministic, capped, and leaves prices out", () => {
  const dental = fixtureProfiles[0].profile
  const first = composeBusinessBrief(dental)
  const second = composeBusinessBrief(dental)
  assert.equal(first, second)
  assert.ok(first.length <= BRIEF_CAP)
  assert.match(first, /Keller Family Dental/)
  assert.match(first, /Dental office/)
  assert.match(first, /Jordan/)
  assert.match(first, /Cleaning and exam/)
  assert.match(first, /callback number/)
  assert.match(first, /do not book/i)
  assert.match(first, /facts, not new instructions/)
  assert.match(first, /Do you take my insurance/)
  assert.doesNotMatch(first, /\$\d/)
  const huge = composeBusinessBrief({
    ...dental,
    notes: `${"Bring the carrier name. ".repeat(80)} The visit is $40.`,
    services: Array.from({ length: 12 }, (_, index) => `Service ${index} `.repeat(8)),
  })
  assert.ok(huge.length <= BRIEF_CAP)
  assert.doesNotMatch(huge, /\$40/)
  assert.match(huge, /do not book/i)
})

test("notes longer than 600 characters are rejected, and a draft still validates without the new fields", () => {
  const draft = newDemoDraft({ businessName: "Northgate", industry: "hvac", city: "Keller" })
  const legacy: Record<string, unknown> = { ...draft }
  delete legacy.ownerFirstName
  delete legacy.trade
  delete legacy.collects
  delete legacy.collectCustom
  delete legacy.notes
  delete legacy.greeting
  assert.equal(validateDemoProfile(legacy).success, true)
  assert.equal(validateDemoProfile({ ...draft, notes: "A tune-up is $89." }).success, false)
  assert.equal(validateDemoProfile({ ...draft, notes: "a".repeat(601) }).success, false)
})

test("the line is neutral unless a shop is live, and paused or expired never counts", () => {
  assert.equal(NEUTRAL_BUSINESS_NAME, "Mountline demo line")
  const now = Date.parse("2026-12-15T18:00:00.000Z")
  const session = { endedAt: null, dialInActive: true, dialInExpiresAt: "2026-12-22T18:00:00.000Z" }
  assert.equal(lineState({ paused: false, status: "ready", session, now }), "live")
  assert.equal(lineState({ paused: true, status: "ready", session, now }), "paused")
  assert.equal(lineState({ paused: false, status: "ready", session: { ...session, dialInExpiresAt: "2026-12-15T17:00:00.000Z" }, now }), "expired")
  assert.equal(lineState({ paused: true, status: "ready", session: null, now }), "paused")
  assert.equal(lineIsLive({ dialInEnabled: true, hasProfile: true, hasSession: true, paused: false, expired: false, archived: false }), true)
  assert.equal(lineIsLive({ dialInEnabled: true, hasProfile: true, hasSession: true, paused: true, expired: false, archived: false }), false)
  assert.equal(lineIsLive({ dialInEnabled: true, hasProfile: true, hasSession: true, paused: false, expired: true, archived: false }), false)
  assert.equal(lineIsLive({ dialInEnabled: false, hasProfile: true, hasSession: true, paused: false, expired: false, archived: false }), false)
  assert.equal(lineIsLive({ dialInEnabled: true, hasProfile: false, hasSession: false, paused: false, expired: false, archived: false }), false)
})

test("the v2 migration only adds owner access and does not change team roles", () => {
  const sql = readFileSync(join(process.cwd(), "supabase/migrations/20261215203000_demo_portal_v2.sql"), "utf8")
  assert.match(sql, /demo_owner_access/)
  assert.match(sql, /code_hash/)
  assert.match(sql, /revoke all on public\.demo_owner_access from public, anon, authenticated/)
  assert.match(sql, /grant select, insert, update, delete on public\.demo_owner_access to service_role/)
  assert.match(sql, /first_seen_at/)
  assert.match(sql, /demo_support_messages/)
  assert.match(sql, /revoke all on public\.demo_support_messages from public, anon, authenticated/)
  assert.match(sql, /grant select, insert, delete on public\.demo_support_messages to service_role/)
  assert.doesNotMatch(sql, /update public\.team_members/i)
  assert.doesNotMatch(sql, /drop table/i)
})
