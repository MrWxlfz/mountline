import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import test from "node:test"
import { monthlyMissedRevenueCents } from "../calculator.ts"
import { demoWebCallRequest } from "../call-request.ts"
import { AI_RECORDING_DISCLOSURE, lockedGreeting } from "../disclosure.ts"
import { fixtureProfiles } from "../fixture.ts"
import { demoPortalNumber, PUBLIC_SAM_AGENT_ID, PUBLIC_SAM_NUMBER } from "../phones.ts"
import { buildDemoBrief } from "../prompt.ts"
import { newDemoDraft, validateDemoProfile } from "../schema.ts"

test("the AI and recording disclosure cannot be removed", () => {
  const draft = newDemoDraft({ businessName: "Keller Family Dental", industry: "dental", city: "Keller" })
  const stripped = validateDemoProfile({ ...draft, greeting: "Thanks for calling. What can I help with?" })
  assert.equal(stripped.success, false)
  if (!stripped.success) assert.match(stripped.errors.join(" "), /disclosure can't be removed/)
  const kept = validateDemoProfile({ ...draft, greetingTail: "Thanks for calling Keller Family Dental." })
  assert.equal(kept.success, true)
  if (kept.success) {
    assert.ok(kept.profile.greeting.startsWith(AI_RECORDING_DISCLOSURE))
    assert.equal(kept.profile.greeting, lockedGreeting(kept.profile.greetingTail))
  }
})

test("a ready demo needs sample callers, and those callers cannot say Sam booked or texted", () => {
  const draft = newDemoDraft({ businessName: "Ridge Line Auto", industry: "auto_repair", city: "Keller" })
  const ready = validateDemoProfile({ ...draft, status: "ready" })
  assert.equal(ready.success, false)
  const booked = validateDemoProfile({
    ...draft,
    sampleCallers: [
      { name: "Elena Vasquez", issue: "A chipped tooth", urgency: "soon", outcome: "You're booked for Thursday" },
      { name: "James Whitaker", issue: "A cleaning", urgency: "routine", outcome: "Request sent to the office" },
      { name: "Priya Shah", issue: "A question", urgency: "routine", outcome: "Request sent to the office" },
    ],
  })
  assert.equal(booked.success, false)
})

test("the spoken brief keeps the disclosure and does not claim a booking or a text", () => {
  const dental = fixtureProfiles[0].profile
  const brief = buildDemoBrief(dental)
  assert.ok(brief.greeting.startsWith(AI_RECORDING_DISCLOSURE))
  assert.match(brief.brief, /recorded/i)
  assert.match(brief.brief, /do not book|Don't say they're booked|Never say something is booked/i)
  assert.doesNotMatch(brief.brief, /you're booked/i)
  const request = demoWebCallRequest({
    agentId: PUBLIC_SAM_AGENT_ID,
    brief,
    businessName: dental.businessName,
    metadata: {},
    webhookUrl: null,
  })
  assert.equal(request.ok, false)
})

test("the public Sam number is refused, and the missed-revenue figure is only an estimate", () => {
  const previous = process.env.RETELL_DEMO_PORTAL_NUMBER
  process.env.RETELL_DEMO_PORTAL_NUMBER = PUBLIC_SAM_NUMBER
  assert.equal(demoPortalNumber(), null)
  process.env.RETELL_DEMO_PORTAL_NUMBER = previous
  const dental = fixtureProfiles[0].profile
  assert.equal(monthlyMissedRevenueCents(dental), Math.round(8 * 0.45 * 28500 * 4.345))
  assert.equal(fixtureProfiles[1].profile.businessName, "Ridge Line Auto")
})

test("the demo migration is additive, locked down, and does not change team roles", () => {
  const sql = readFileSync(join(process.cwd(), "supabase/migrations/20261215180000_demo_portal.sql"), "utf8")
  assert.match(sql, /enable row level security/)
  assert.match(sql, /revoke all on public\.demo_profiles from public, anon, authenticated/)
  assert.match(sql, /grant select, insert, update, delete on public\.demo_profiles to service_role/)
  assert.match(sql, /mode in \('web', 'inbound'\)/)
  const live = sql.split("\n").filter((line) => !line.trim().startsWith("--")).join("\n")
  assert.doesNotMatch(live, /update public\.team_members/i)
  assert.match(sql, /set role = 'admin'/)
})
