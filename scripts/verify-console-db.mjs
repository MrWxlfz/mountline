// Disposable PostgreSQL only. This test accepts no connection string.
import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { PGlite } from "@electric-sql/pglite"
const db = new PGlite()
const query = async (sql, params = []) => (await db.query(sql, params)).rows
const denied = async (sql, params, pattern) => assert.rejects(query(sql, params), pattern)
try {
  await db.exec("create role anon; create role authenticated; create role service_role bypassrls;")
  await db.exec(await readFile(new URL("../supabase/staging/customer-workspaces.sql", import.meta.url), "utf8"))
  for (const role of ["anon", "authenticated"]) {
    await db.exec("set role " + role)
    await denied("select * from workspace_calls", [], /permission denied/)
    await denied("select * from workspace_call_page(gen_random_uuid(),'trial')", [], /permission denied/)
    await denied("select save_workspace_draft('x','Example','example','UTC')", [], /permission denied/)
    await db.exec("reset role")
  }
  await db.exec("set role service_role")
  const create = "select * from save_workspace_draft('staging-operator','Test shop',$1,'America/Chicago')"
  const [a, b, c] = await Promise.all(
    ["keller-family-dental", "second", "third"].map(async (slug) => (await query(create, [slug]))[0].id),
  )
  await denied(create, ["second"], /unique/)
  const revise = "select * from save_workspace_draft('staging-operator','Revised','third','UTC',$1,$2,$3)"
  await query(revise, [c, 1, false])
  await denied(revise, [c, 1, false], /Draft changed/)
  await query(revise, [c, 2, true])
  await denied(revise, [c, 3, false], /Draft changed/)
  await denied("update workspaces set lifecycle='trial' where id=$1", [a], /check constraint/)
  const line =
    "insert into workspace_lines(workspace_id,phone,agent_id,fallback) values($1,$2,$3,'voicemail') returning id"
  await denied(line, [a, "+18174820677", "agent_test"], /check constraint/)
  const key = (await query(line, [a, "+18175550143", "agent_test"]))[0].id
  await denied(line, [b, "+18175550144", "agent_test"], /unique/)
  const calls =
    "insert into workspace_calls(workspace_id,line_id,vendor_call_id,audience,started_at) select $1,$2,$3::text||n,$4,now() from generate_series(1,$5::integer) n"
  await denied(calls, [b, key, "foreign", "trial", 1], /mismatched workspace/)
  await denied(calls, [a, key, "draft", "production", 1], /mismatched workspace/)
  const trial =
    "update workspaces set lifecycle='trial',trial_start=now()-interval '1 day',trial_end=now()+interval '1 day',allowance_seconds=300 where id=$1"
  await query(trial, [a])
  await query(trial, [b])
  await denied(calls, [a, key, "disabled", "trial", 1], /not verified/)
  await denied("update workspace_lines set workspace_id=$1 where id=$2", [b, key], /immutable/)
  await query(
    "insert into workspace_settings(workspace_id,revision,editable,saved_by) values($1,1,'{}','staging-operator')",
    [a],
  )
  await query("update workspace_lines set verified_revision=1,verified_at=now(),deployment='verified' where id=$1", [
    key,
  ])
  await denied(calls, [b, key, "wrong", "trial", 1], /not verified/)
  await denied(calls, [a, key, "wrong", "production", 1], /mismatched workspace/)
  await query("update workspaces set trial_end=now()-interval '1 hour' where id=$1", [a])
  await denied(calls, [a, key, "after", "trial", 1], /expired/)
  await query(trial, [a])
  await query(calls, [a, key, "trial", "trial", 1])
  await query("update workspaces set lifecycle='production',activated_at=now() where id=$1", [a])
  await denied(calls, [a, key, "trial", "trial", 1], /mismatched workspace/)
  await query(calls, [a, key, "prod", "production", 73])
  await denied(calls, [a, key, "prod", "production", 1], /unique/)
  await denied("update workspace_calls set audience='trial' where audience='production'", [], /immutable/)
  const page = (id, before = null, size = 25, kind = "production") =>
    query("select * from workspace_call_page($1,$2,$3,$4)", [id, kind, before, size])
  const first = await page(a)
  const next = await page(a, first.at(-1).id)
  const last = await page(a, next.at(-1).id)
  assert.equal(new Set([...first, ...next, ...last].map((c) => c.id)).size, 73)
  assert.equal((await page(a, null, 999)).length, 51)
  assert.equal((await page(b)).length, 0)
  assert.equal((await page(a, first[0].id, 25, "trial")).length, 0)
  assert.equal((await page(a, null, 25, "trial")).length, 1)
  await denied("delete from workspace_events", [], /permission denied/)
  assert.equal((await query("select * from workspace_events where workspace_id=$1", [c])).length, 3)
  console.log(
    "PASS  ephemeral PostgreSQL · grants, provisioning, audit, stale edits, archive, tenant keys, protected line, duplicate events, scoped & bounded tied-time pages",
  )
} finally {
  await db.close()
}
