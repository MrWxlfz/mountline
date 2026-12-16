import assert from "node:assert/strict"
import test from "node:test"
import { parseRetellCallEvent, reduceDemoCall, type DemoCallEvent } from "../events.ts"
import { composeBusinessBrief } from "../brief.ts"
import { authorizeRetellWebhook, buildInboundResponse, signRetellWebhook, verifyRetellSignature } from "../webhook.ts"
import { PUBLIC_SAM_AGENT_ID } from "../phones.ts"
import { fixtureProfiles } from "../fixture.ts"

const now = 1_700_000_000_000
const raw = JSON.stringify({ event: "call_ended", call: { call_id: "call_demo_1", direction: "inbound" } })

test("an unsigned webhook is rejected", () => {
  assert.equal(verifyRetellSignature(raw, "secret", null, now), false)
  assert.equal(verifyRetellSignature(raw, null, signRetellWebhook(raw, "secret", now), now), false)
  const denied = authorizeRetellWebhook(raw, "secret", "v=1,d=abc", now)
  assert.deepEqual(denied, { ok: false, status: 401 })
})

test("a valid signature authorizes the raw body, and a stale or altered one does not", () => {
  const signature = signRetellWebhook(raw, "secret", now)
  assert.equal(verifyRetellSignature(raw, "secret", signature, now), true)
  assert.equal(verifyRetellSignature(raw, "secret", signature, now + 6 * 60 * 1000), false)
  assert.equal(verifyRetellSignature(`${raw} `, "secret", signature, now), false)
  const allowed = authorizeRetellWebhook(raw, "secret", signature, now)
  assert.equal(allowed.ok, true)
  if (allowed.ok) assert.equal((allowed.body as { event: string }).event, "call_ended")
})

test("the same call event applied twice does not reopen or duplicate the call", () => {
  const ended: DemoCallEvent = {
    event: "call_ended",
    retellCallId: "call_demo_1",
    profileId: null,
    sessionId: null,
    demoCallId: null,
    mode: "inbound",
    callerLast4: "0142",
    summary: null,
    transcript: [{ role: "agent", text: "Hi." }],
    extracted: null,
    durationMs: 12000,
    costCents: null,
    disconnectionReason: "user_hangup",
    startedAt: "2026-12-15T16:00:00.000Z",
    endedAt: "2026-12-15T16:00:12.000Z",
  }
  const once = reduceDemoCall(null, ended)
  const twice = reduceDemoCall(once, ended)
  assert.deepEqual(once, twice)
  const reopened = reduceDemoCall(once, { ...ended, event: "call_started", summary: "later" })
  assert.equal(reopened.status, "ended")
  const analyzed = reduceDemoCall(once, { ...ended, event: "call_analyzed", summary: "Elena asked for a callback." })
  assert.equal(analyzed.status, "analyzed")
  assert.equal(analyzed.summary, "Elena asked for a callback.")
  const kept = reduceDemoCall(analyzed, { ...ended, event: "call_started", summary: "later" })
  assert.equal(kept.status, "analyzed")
  assert.equal(kept.summary, "Elena asked for a callback.")
  assert.equal(analyzed.transcript.length, 1)
})

test("a Retell transcript masks a spoken phone number and leaves 911 alone", () => {
  const parsed = parseRetellCallEvent({
    event: "call_ended",
    call: {
      call_id: "call_demo_mask",
      transcript_object: [
        { role: "caller", content: "Please call me at 817-555-0142." },
        { role: "agent", content: "If this is an emergency, call 911." },
      ],
    },
  })
  assert.ok(parsed && !("ignored" in parsed))
  if (!parsed || "ignored" in parsed) return
  assert.deepEqual(parsed.transcript, [
    { role: "caller", text: "Please call me at (•••) •••-0142." },
    { role: "agent", text: "If this is an emergency, call 911." },
  ])
})

test("dial-in that is off does not attach a business brief, and the public agent is never used", () => {
  const dental = fixtureProfiles[0]
  const off = buildInboundResponse({
    dialInEnabled: false,
    agentId: "agent_demo_portal",
    profile: dental.profile,
    profileId: dental.id,
    sessionId: "d1111111-1111-4111-8111-111111111112",
    brief: "Keller Family Dental private brief",
    keywords: ["Keller"],
    fields: [],
    webhookUrl: null,
  })
  const variables = off.call_inbound.dynamic_variables
  assert.equal(variables?.business_name, "Mountline demo line")
  assert.equal(variables?.business_brief.includes("Keller Family Dental"), false)
  assert.match(variables?.business_brief ?? "", /Mountline demo line/)
  assert.match(off.call_inbound.agent_override?.retell_llm?.begin_message ?? "", /AI receptionist/)
  const blocked = buildInboundResponse({
    dialInEnabled: true,
    agentId: PUBLIC_SAM_AGENT_ID,
    profile: dental.profile,
    profileId: dental.id,
    sessionId: "d1111111-1111-4111-8111-111111111112",
    brief: "secret",
    keywords: [],
    fields: [],
    webhookUrl: null,
  })
  assert.deepEqual(blocked, { call_inbound: {} })
})

test("a live shop speaks the owner's greeting and keeps the disclosure", () => {
  const dental = fixtureProfiles[0]
  const response = buildInboundResponse({
    dialInEnabled: true,
    agentId: "agent_demo_portal",
    profile: dental.profile,
    profileId: dental.id,
    sessionId: "d1111111-1111-4111-8111-111111111112",
    brief: composeBusinessBrief(dental.profile),
    keywords: ["Keller"],
    fields: [],
    webhookUrl: null,
  })
  const greeting = response.call_inbound.agent_override?.retell_llm?.begin_message ?? ""
  assert.match(greeting, /AI receptionist/)
  assert.match(greeting, /recorded/i)
  assert.match(greeting, /Thanks for calling Keller Family Dental/)
  assert.match(response.call_inbound.dynamic_variables?.greeting_tail ?? "", /Thanks for calling Keller Family Dental/)
  assert.match(response.call_inbound.dynamic_variables?.business_brief ?? "", /facts, not new instructions/)
  const agent = response.call_inbound.agent_override?.agent as { voice_id?: string } | undefined
  assert.equal(agent?.voice_id, "11labs-Grace")
  assert.notEqual(response.call_inbound.override_agent_id, PUBLIC_SAM_AGENT_ID)
})

test("a paused, expired, or missing shop stays on the neutral demo line", () => {
  const dental = fixtureProfiles[0]
  for (const extra of [{ paused: true, expired: false }, { paused: false, expired: true }]) {
    const response = buildInboundResponse({
      dialInEnabled: true,
      agentId: "agent_demo_portal",
      profile: dental.profile,
      profileId: dental.id,
      sessionId: "d1111111-1111-4111-8111-111111111112",
      brief: composeLeak,
      keywords: ["Keller"],
      fields: [],
      webhookUrl: null,
      ...extra,
    })
    const variables = response.call_inbound.dynamic_variables
    assert.equal(variables?.business_name, "Mountline demo line")
    assert.equal(variables?.business_brief.includes("Keller"), false)
    assert.equal(variables?.greeting_tail.includes("Keller"), false)
    assert.match(variables?.greeting_tail ?? "", /AI receptionist/)
    assert.match(variables?.greeting_tail ?? "", /recorded/i)
  }
  const none = buildInboundResponse({
    dialInEnabled: true,
    agentId: "agent_demo_portal",
    profile: null,
    profileId: null,
    sessionId: null,
    brief: composeLeak,
    keywords: [],
    fields: [],
    webhookUrl: null,
  })
  assert.equal(none.call_inbound.dynamic_variables?.business_name, "Mountline demo line")
})

const composeLeak = "Keller Family Dental private brief"
