import assert from "node:assert/strict"
import test from "node:test"
import { receptionistPresence } from "../receptionist-status.ts"

const base = {
  paused: false,
  archived: false,
  dialInEnabled: true,
  sessionConfigured: true,
  expired: false,
  onDemoLine: true,
  hoursDetail: "Open until 5 PM.",
}

test("Sam is answering only when the demo line is actually live", () => {
  assert.deepEqual(receptionistPresence(base), {
    state: "answering",
    label: "Sam is answering",
    detail: "Demo line. Open until 5 PM.",
    scope: "demo",
  })
})

test("Sam stays off when dial-in is disabled, expired, or this profile is not the live route", () => {
  assert.equal(receptionistPresence({ ...base, dialInEnabled: false }).label, "Sam is off")
  assert.equal(receptionistPresence({ ...base, expired: true }).label, "Sam is off")
  assert.equal(receptionistPresence({ ...base, onDemoLine: false }).detail, "Call routing isn't turned on.")
})

test("paused and not set up are not reported as answering", () => {
  assert.equal(receptionistPresence({ ...base, paused: true }).state, "paused")
  assert.equal(receptionistPresence({ ...base, sessionConfigured: false }).label, "Not set up")
  assert.equal(receptionistPresence({ ...base, archived: true }).state, "off")
})
