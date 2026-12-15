import assert from "node:assert/strict"
import test from "node:test"
import { FIXTURE_DENTAL_ID, fixtureLiveCall, fixtureProfiles } from "../fixture.ts"
import { formatCallTime, ownerFeed, sampleCalls } from "../sample-data.ts"
import { newDemoDraft } from "../schema.ts"

const now = new Date("2026-12-15T18:00:00.000Z")

test("sample calls use distinct people, with today, yesterday, and an after-hours call", () => {
  const dental = fixtureProfiles.find((item) => item.id === FIXTURE_DENTAL_ID)!
  const calls = sampleCalls(dental.profile, dental.id, now)
  const names = calls.map((call) => call.caller)
  assert.equal(new Set(names).size, names.length)
  assert.ok(names.length >= 5 && names.length <= 6)
  assert.equal(names.includes("Elena Vasquez"), false)
  const labels = calls.map((call) => formatCallTime(call.at, now, dental.profile.timezone))
  assert.ok(labels.includes("Today 9:12 AM"))
  assert.ok(labels.includes("Yesterday 6:48 PM"))
  assert.ok(calls.some((call) => call.afterHours))
  const live = fixtureLiveCall(dental.profile)
  const feed = ownerFeed({
    profile: dental.profile,
    profileId: dental.id,
    live: [{
      id: live.id,
      startedAt: live.at,
      callerLast4: live.callbackLast4,
      summary: live.summary,
      transcript: live.transcript,
      extracted: live.extracted,
    }],
    now,
    liveOnly: false,
  })
  assert.equal(feed[0]?.source, "live")
  assert.equal(feed[0]?.caller, "Elena Vasquez")
  assert.equal(new Set(feed.map((call) => call.caller)).size, feed.length)
})

test("a draft with no sample callers still gets distinct trade callers", () => {
  const draft = newDemoDraft({ businessName: "Keller Family Dental", industry: "dental", city: "Keller" })
  const calls = sampleCalls(draft, "draft", now)
  const names = calls.map((call) => call.caller)
  assert.equal(new Set(names).size, names.length)
  assert.ok(names.length >= 5 && names.length <= 6)
})
