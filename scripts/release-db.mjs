import { PGlite } from "@electric-sql/pglite"
import { readFile } from "node:fs/promises"
export async function disposable() {
  const db = new PGlite()
  await db.exec("create role anon;create role authenticated;create role service_role bypassrls;")
  for (const file of [
    "staging/empty-project",
    "migrations/20261215180000_demo_portal",
    "migrations/20261215203000_demo_portal_v2",
    "migrations/20261216120000_owner_invite_and_app",
    "staging/customer-workspaces",
    "staging/release-candidate",
    "staging/demo-transactions",
    "staging/owner-renewal",
    "staging/alert-recovery",
  ]) {
    const sql = await readFile(new URL("../supabase/" + file + ".sql", import.meta.url), "utf8")
    try {
      await db.exec(sql)
    } catch (e) {
      throw new Error(file + " " + e.message)
    }
  }
  return db
}
