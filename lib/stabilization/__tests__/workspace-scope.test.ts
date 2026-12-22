import test from "node:test"
import assert from "node:assert/strict"
import { bindWorkspace, ownsCallback, type Grant, type Workspace } from "../../workspaces/scope.ts"

const grant: Grant = { namespace: "sales", workspaceId: "business", id: "invite", revokedAt: null, expiresAt: new Date(100).toISOString() }
const sales: Workspace = { namespace: "sales", id: "business", kind: "demo" }
const trial: Workspace = { namespace: "customer", id: "business", kind: "trial", startsAt: 10, endsAt: 60 }

test("the same ID in another namespace, another grant, a replaced slug or expired access cannot open a workspace", () => {
  assert.ok(bindWorkspace(sales, grant, "invite", 50))
  for (const scope of [trial, { ...sales, id: "foreign" }, { ...trial, kind: "production" as const }]) {
    assert.equal(bindWorkspace(scope, grant, "invite", 50), null)
  }
  assert.equal(bindWorkspace(sales, grant, "revoked", 50), null)
  for (const patch of [{ revokedAt: "today" }, { expiresAt: "" }, { expiresAt: new Date(50).toISOString() }]) {
    assert.equal(bindWorkspace(sales, { ...grant, ...patch }, "invite", 50), null)
  }
})

test("trial dates are independent of an invitation and activation retains the customer ID", () => {
  const customer = { ...grant, namespace: "customer" as const }
  assert.equal(bindWorkspace(trial, customer, "invite", 9), null)
  assert.ok(bindWorkspace(trial, customer, "invite", 10))
  assert.equal(bindWorkspace(trial, customer, "invite", 60), null)
  assert.ok(bindWorkspace({ ...trial, kind: "production" }, customer, "invite", 60))
})

test("callbacks require a matching finished, actionable record inside the current binding", () => {
  const scope = bindWorkspace(sales, grant, "invite", 50)!
  const row = { namespace: "sales" as const, workspaceId: "business", id: "call", complete: true, followUp: true }
  assert.ok(ownsCallback(scope, row, "call"))
  for (const patch of [{ namespace: "customer" as const }, { workspaceId: "other" }, { id: "example" }, { complete: false }, { followUp: false }]) {
    assert.equal(ownsCallback(scope, { ...row, ...patch }, "call"), false)
  }
})
