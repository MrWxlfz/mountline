import assert from "node:assert/strict"
import test from "node:test"
import { liveDialIn, sessionAfterArchive } from "../dial-in.ts"

const open = {
  id: "session",
  endedAt: null,
  dialInActive: true,
  dialInExpiresAt: "2026-12-15T20:00:00.000Z",
}

test("archiving ends the open session and turns dial-in off", () => {
  const closed = sessionAfterArchive(open, "2026-12-15T18:00:00.000Z")
  assert.equal(closed.endedAt, "2026-12-15T18:00:00.000Z")
  assert.equal(closed.dialInActive, false)
  assert.equal(closed.dialInExpiresAt, null)
  const again = sessionAfterArchive(closed, "2026-12-15T19:00:00.000Z")
  assert.equal(again.endedAt, closed.endedAt)
  assert.equal(again.dialInActive, false)
})

test("dial-in skips an archived profile even when the session flag is still on", () => {
  const now = Date.parse("2026-12-15T18:00:00.000Z")
  const ready = { profile: { status: "ready" } }
  const archived = { profile: { status: "archived" } }
  assert.deepEqual(liveDialIn(open, ready, now)?.profile, ready)
  assert.equal(liveDialIn(open, archived, now), null)
  assert.equal(liveDialIn({ ...open, endedAt: "2026-12-15T17:00:00.000Z" }, ready, now), null)
  assert.equal(liveDialIn(open, { paused: true, profile: { status: "ready" } }, now), null)
})
