import { strict as assert } from "node:assert"
import test from "node:test"
import { presentCallback, dialableTel } from "../../demo/callback-display.ts"
import { withoutWorkspaceData } from "../../workspaces/telemetry.ts"

test("do not attach private URLs, invitations or owner cookies to error and trace reports", () => {
  for (const path of ["/o/shop", "/w/shop", "/o/shop/i/token", "%2Fo%2Fshop", "ml_owner"]) {
    assert.equal(withoutWorkspaceData({ spans: [{ data: { url: path } }] }), null)
  }
  const ordinary = { request: { url: "/receptionist" } }
  assert.equal(withoutWorkspaceData(ordinary), ordinary)
})

test("examples, fictional exchanges, unrelated numbers and incomplete caller ID cannot dial", () => {
  const record = { label: "Callback number", value: "817 555 0123" }
  const present = (label: string, value: string, simulated = false) =>
    presentCallback({ simulated, last4: "0123", extracted: [{ label, value }] })
  assert.equal(present(record.label, record.value).tel, null)
  assert.equal(present("Account number", "817 234 5678").tel, null)
  assert.equal(present("Phone", "817 234 5678", true).tel, null)
  assert.equal(present("Phone", "0123").tel, null)
  assert.equal(dialableTel("tel:+18175550123", false), null)
  assert.equal(present("Phone", "(817) 234-5678").tel, "tel:+18172345678")
})
