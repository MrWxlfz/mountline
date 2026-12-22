import assert from "node:assert/strict"
import { disposable } from "./release-db.mjs"
const db = await disposable()
const q = async (sql, ...args) => (await db.query(sql, args)).rows[0]
const scalar = async (sql, ...args) => (await q("select " + sql + " as x", ...args)).x
try {
  await db.exec("set role service_role")
  const demo = await scalar("(gen_random_uuid())")
  await q(
    "insert into demo_profiles(id,business_name,industry,voice_id,personality,created_by) values($1,'Test','test','test','test','test')",
    demo,
  )
  const sessions = await Promise.all(
    [1, 2].map(() => q("insert into demo_sessions(profile_id,created_by) values($1,'test') returning id", demo)),
  )
  await Promise.all(sessions.map((s) => scalar("demo_assign($1,true)", s.id)))
  assert.equal(await scalar("(select count(*)::int from demo_sessions where dial_in_active)"), 1)
  await assert.rejects(scalar("demo_assign(gen_random_uuid(),true)"))
  assert.equal(await scalar("(select count(*)::int from demo_sessions where dial_in_active)"), 1)
  const rotate = (i) =>
    scalar("demo_rotate($1,'test',$2,$3,now()+interval '1 day')", demo, "x".repeat(70), i.repeat(64))
  await Promise.all([rotate("a"), rotate("b")])
  assert.equal(await scalar("(select count(*)::int from demo_owner_access where revoked_at is null)"), 1)
  for (const role of ["anon", "authenticated"]) {
    await db.exec("set role " + role)
    for (const expr of [
      "customer_owner('x','read','{}')",
      "customer_pending()",
      "customer_delivery(gen_random_uuid(),'claim')",
      "customer_event('admit','{}')",
      "customer_command(gen_random_uuid(),1,'a','trial','{}')",
      "demo_assign(gen_random_uuid(),true)",
      "customer_detail(gen_random_uuid())",
    ])
      await assert.rejects(scalar(expr), /permission denied/)
    await db.exec("reset role")
  }
  await db.exec("set role service_role")
  const id = await scalar("(save_workspace_draft('actor','Test','test','UTC')).id")
  let v = 1
  const act = (op, args = {}, version = v++) =>
    scalar("customer_command($1,$2,'operator',$3,$4)", id, version, op, args)
  const credentials = { digest: "a".repeat(64), code: "b".repeat(64) }
  await assert.rejects(act("production", {}, v))
  await act("save", { settings: { hours: "Monday" }, email: "sink@example.invalid" })
  await act("verify", { phone: "+18175550123", agent: "agent_test", revision: 1, binding: { engine: "llm_test" } })
  await act("trial", { days: 1, seconds: 120 })
  const first = await act("invite", credentials)
  await assert.rejects(act("invite", credentials, v - 1))
  const owner = (op, args = {}) => scalar("customer_owner('test',$1,$2)", op, args)
  const session = await owner("exchange", { digest: credentials.digest })
  assert.equal(first.grant, session.grant)
  assert.equal(await owner("read", { ...session, workspace: demo }), null)
  assert.equal(
    await owner("exchange", { code: credentials.code, requester: "d".repeat(64) }).then((x) => x.grant),
    session.grant,
  )
  for (let i = 0; i < 5; i++) assert.equal(await owner("exchange", { code: "x", requester: "f".repeat(64) }), null)
  assert.equal(await owner("exchange", { code: credentials.code, requester: "f".repeat(64) }), null)
  await owner("alerts", { ...session, value: true })
  const args = {
    phone: "+18175550123",
    agent: "agent_test",
    vendor: "event1",
    slug: "test",
    binding: { engine: "llm_test" },
  }
  const event = (op, data = {}) => scalar("customer_event($1,$2)", op, { ...args, ...data })
  assert.equal(await event("admit", { agent: "agent_other" }), null)
  assert.equal(await event("admit", { binding: { engine: "wrong" } }), null)
  assert.equal((await event("admit")).seconds, 120)
  assert.equal((await event("admit")).seconds, 120)
  assert.equal(await event("admit", { vendor: "other" }), null)
  const call = {
    duration: 20000,
    start: new Date(Date.now() - 20000),
    end: new Date(),
    summary: "Example",
    transcript: [],
    callback: { requested: true },
  }
  const { alert } = await event("analyzed", call)
  assert.ok(alert)
  const claim = () => scalar("customer_delivery($1,'claim')", alert)
  assert.equal(await claim(), "sink@example.invalid")
  assert.equal(await claim(), null)
  const finish = (op) => scalar("customer_delivery($1,$2)", alert, op)
  const due = async () => q("update workspace_alerts set retry_at=now() where call_id=$1", alert)
  for (let i = 1; i <= 2; i++) {
    assert.equal(await finish("transient"), "queued")
    assert.equal(await claim(), null)
    await due()
    assert.deepEqual(await scalar("customer_pending()"), [alert])
    assert.equal(await claim(), "sink@example.invalid")
  }
  assert.equal(await finish("transient"), "failed")
  assert.equal(await claim(), null)
  assert.equal((await scalar("customer_detail($1)", id)).alert.attempts, 3)
  await owner("callback", { ...session, id: alert, done: true })
  await event("ended", call)
  await event("analyzed", call)
  assert.equal((await owner("read", session)).rows[0].callback_state, "done")
  assert.equal((await owner("read", session)).remaining, 100)
  await owner("callback", { ...session, id: alert, done: false })
  assert.equal((await owner("read", session)).rows[0].callback_state, "pending")
  for (const op of ["unknown", "accepted", "opt-out"]) {
    const vendor = "test-" + op
    await event("admit", { vendor })
    const a = await event("analyzed", { ...call, vendor })
    assert.ok(a.alert)
    if (op === "opt-out") await owner("alerts", { ...session, value: false })
    else {
      assert.ok(await scalar("customer_delivery($1,'claim')", a.alert))
      await scalar("customer_delivery($1,$2)", a.alert, op)
    }
    assert.equal(await scalar("customer_delivery($1,'claim')", a.alert), null)
  }
  await act("invite", { ...credentials, digest: "c".repeat(64) })
  assert.equal(await owner("read", session), null)
  const next = await owner("exchange", { digest: "c".repeat(64) })
  await q(
    "update workspace_access set created_at=now()-interval '2 hours',expires_at=now()-interval '1 hour' where id=$1",
    next.grant,
  )
  assert.equal(await owner("read", next), null)
  await q(
    "update workspaces set trial_start=now()-interval '2 days',trial_end=now()-interval '1 day' where id=$1",
    id,
  )
  assert.equal(await event("admit", { vendor: "expired" }), null)
  await act("production")
  assert.equal(await scalar("(select count(*)::int from workspace_call_page($1,'production'))", id), 0)
  const digest = "e".repeat(64),
    verifier = "s1:" + "f".repeat(32) + ":" + "2".repeat(64)
  const paid = await act("invite", { ...credentials, digest })
  assert.deepEqual(await owner("exchange", { digest }), { setup: true })
  const enrolled = await owner("exchange", { digest, verifier })
  assert.equal(enrolled.grant, paid.grant)
  assert.equal(await owner("exchange", { digest, verifier }), null)
  const login = () => owner("credential", { requester: "3".repeat(64) })
  await q("update workspace_access set created_at=now()-interval '14 days' where id=$1", paid.grant)
  assert.equal((await login()).verifier, verifier)
  assert.ok(await owner("read", enrolled))
  await act("revoke")
  assert.equal(await login(), null)
  assert.equal(await owner("read", enrolled), null)
  await act("suspend")
  assert.equal(await event("admit", { vendor: "last" }), null)
  await assert.rejects(act("trial", { days: 7, seconds: 300 }, v))
  console.log(
    "PASS · serialized demo commands, permissions, activation, grants, signed-session scope, metering, replay, outbox and callback lifecycle",
  )
} finally {
  await db.close()
}
