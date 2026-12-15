import test from "node:test"
import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"

const root = process.cwd()
const ai = readFileSync(join(root, "lib/signal/ai.ts"), "utf8")
const leadRuns = readFileSync(join(root, "lib/signal/lead-runs.ts"), "utf8")

function assertThreePassOrder(source: string, label: string) {
  const diagnosis = source.indexOf("runSignalLeadDealDiagnosisAi(salesContext)")
  const strategy = source.indexOf("runSignalLeadSalesStrategyAi({ ...salesContext")
  const scripts = source.indexOf("runSignalLeadScriptsAi({ ...salesContext")
  assert.ok(diagnosis >= 0, `${label}: diagnosis pass is missing`)
  assert.ok(strategy > diagnosis, `${label}: strategy must follow diagnosis`)
  assert.ok(scripts > strategy, `${label}: scripts must follow strategy`)
}

test("lead runs enforce diagnosis then strategy then scripts", () => {
  assertThreePassOrder(leadRuns, "lead run")
  assert.equal(existsSync(join(root, "app/api/signal")), false)
})

test("script generation receives approved layers and a bounded quality retry", () => {
  assert.match(ai, /diagnosis:\s*SignalLeadDealDiagnosisOutput/)
  assert.match(ai, /strategy:\s*SignalLeadSalesStrategyOutput/)
  assert.match(ai, /qualityCritique\?:\s*string/)
  assert.match(leadRuns, /qualityCritique:\s*selectedPack\.issues\.slice\(0, 8\)/)
  assert.match(leadRuns, /qualityRetryCount\s*=\s*1/)
})

test("sales persistence records version metadata on lead runs", () => {
  assert.match(leadRuns, /SIGNAL_SALES_PROMPT_VERSION/)
  assert.match(leadRuns, /SIGNAL_SALES_STRATEGY_VERSION/)
})

test("private observations stay outside the verified public fact ledger", () => {
  assert.match(leadRuns, /Private observations inform diagnosis and discovery, but never enter the/)
  assert.match(leadRuns, /observations:\s*\(storedObservations \|\| \[\]\)\.map/)
})

test("the sales prompt requires ethical objection loops and all practical variants", () => {
  for (const token of [
    "acknowledge",
    "clarify",
    "reframe",
    "next_step",
    "loop_limit",
    "more_specific",
    "remove_jargon",
    "higher_confidence",
    "low_pressure",
    "phone",
    "walk_in",
    "text",
    "email",
  ]) {
    assert.match(ai, new RegExp(token), token)
  }
})
