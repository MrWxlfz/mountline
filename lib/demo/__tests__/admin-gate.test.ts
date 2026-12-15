import assert from "node:assert/strict"
import test from "node:test"
import { adminApiStatus, adminPageGate, decideDemoAdmin, type DemoTeamMember } from "../admin-gate.ts"
import { postSignInPath } from "../routing.ts"

const admin: DemoTeamMember = { id: "team-1", role: "admin", status: "active", clerkUserId: "user_admin" }

test("a missing admin env denies access even when the database row is an admin", () => {
  const decision = decideDemoAdmin({
    allowlistUserId: null,
    identity: { userId: "user_admin" },
    teamMember: admin,
  })
  assert.deepEqual(decision, { status: "denied", reason: "missing_env" })
  assert.equal(adminPageGate(decision).kind, "not_found")
  assert.equal(adminApiStatus(decision), 404)
})

test("someone who is not the allowlisted admin gets a not-found page", () => {
  const decision = decideDemoAdmin({
    allowlistUserId: "user_admin",
    identity: { userId: "user_other" },
    teamMember: { id: "team-2", role: "admin", status: "active", clerkUserId: "user_other" },
  })
  assert.equal(decision.status, "denied")
  assert.equal(adminPageGate(decision).kind, "not_found")
  assert.equal(adminApiStatus(decision), 404)
})

test("the allowlist alone is not enough, and a null clerk id never counts", () => {
  const teamRole = decideDemoAdmin({
    allowlistUserId: "user_admin",
    identity: { userId: "user_admin" },
    teamMember: { ...admin, role: "team" },
  })
  assert.deepEqual(teamRole, { status: "denied", reason: "not_admin" })
  const emailOnly = decideDemoAdmin({
    allowlistUserId: "user_admin",
    identity: { userId: "user_admin" },
    teamMember: { ...admin, clerkUserId: null },
  })
  assert.deepEqual(emailOnly, { status: "denied", reason: "not_admin" })
})

test("a signed-out visitor is sent to the portal sign-in, and an authorized admin is allowed", () => {
  const signedOut = decideDemoAdmin({ allowlistUserId: "user_admin", identity: null, teamMember: null })
  assert.equal(signedOut.status, "unauthenticated")
  assert.deepEqual(adminPageGate(signedOut, "/demo/abc"), { kind: "redirect", to: "/demo/sign-in?redirect_url=%2Fdemo%2Fabc" })
  assert.equal(adminApiStatus(signedOut), 401)
  const allowed = decideDemoAdmin({ allowlistUserId: "user_admin", identity: { userId: "user_admin" }, teamMember: admin })
  assert.equal(adminPageGate(allowed).kind, "allow")
})

test("after sign-in, only an admin is sent into the demo portal", () => {
  assert.equal(postSignInPath({ isAdmin: true, isTeamMember: true, requested: "/demo/abc" }), "/demo/abc")
  assert.equal(postSignInPath({ isAdmin: true, isTeamMember: true, requested: "/team/receptionist" }), "/team/receptionist")
  assert.equal(postSignInPath({ isAdmin: true, isTeamMember: true, requested: null }), "/demo")
  assert.equal(postSignInPath({ isAdmin: false, isTeamMember: true, requested: "/demo" }), "/team/receptionist")
  assert.equal(postSignInPath({ isAdmin: false, isTeamMember: true, requested: "/team/receptionist?view=studio" }), "/team/receptionist?view=studio")
  assert.equal(postSignInPath({ isAdmin: false, isTeamMember: false, requested: "/demo" }), "/no-account")
})
