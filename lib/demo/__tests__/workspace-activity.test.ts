import test from "node:test"
import assert from "node:assert/strict"
import { liveCallFromRecord } from "../sample-data.ts"
import { parseRetellCallEvent, reduceDemoCall } from "../events.ts"

const base = { id: "test", startedAt: null, callerLast4: "0112", summary: null, status: "ended", transcript: [], extracted: [] }

test("a missing summary or callback request is never presented as a delivered message", () => {
  const call = liveCallFromRecord(base)
  assert.equal(call.summary, "")
  assert.equal(call.outcome, "Call ended")
  assert.equal(call.kind, "message")
})

test("stored analysis separates caller, phone, actual reason and informational outcome", () => {
  const call = liveCallFromRecord({ ...base, extracted: [
    { label: "caller phone", value: "555" }, { label: "caller name", value: "Terry" },
    { label: "callback requested", value: "false" }, { label: "reason", value: "Opening hours" },
    { label: "outcome", value: "question_answered" },
  ] })
  assert.equal(call.caller, "Terry")
  assert.equal(call.issue, "Opening hours")
  assert.equal(call.kind, "answered")
  assert.equal(call.outcome, "Question answered")
})

test("Retell analysis survives ingestion and replay into the workspace projection", () => {
  const event = parseRetellCallEvent({ event: "call_analyzed", call: {
    call_id: "call_fixture_test", direction: "inbound", duration_ms: 49000,
    metadata: { profile_id: "d1111111-1111-4111-8111-111111111111" },
    transcript_object: [{ role: "user", content: "Could you call me tomorrow?" }],
    call_analysis: {
      call_summary: "The caller requested a return call tomorrow.",
      custom_analysis_data: { caller_name: "Casey", callback_number: "8175550123", reason: "Follow-up", outcome: "callback_requested" },
    },
  } })
  assert.ok(event && !("ignored" in event))
  const snapshot = reduceDemoCall(reduceDemoCall(null, event), event)
  const call = liveCallFromRecord({ id: "test", ...snapshot })
  assert.equal(call.source, "line")
  assert.equal(call.kind, "message")
  assert.equal(call.outcome, "Callback requested")
  assert.equal(call.caller, "Casey")
  assert.equal(call.durationMs, 49000)
  assert.equal(call.transcript.length, 1)
  assert.equal(call.transcript[0].role, "caller")
  assert.equal(call.summary, "The caller requested a return call tomorrow.")
})
