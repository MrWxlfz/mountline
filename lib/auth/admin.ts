import "server-only"
import { databaseCredentials, isolatedRuntime } from "../auth/isolation.ts"

import { notFound, redirect } from "next/navigation"
import { NextResponse } from "next/server"
import { getServerIdentity, type AuthenticatedIdentity } from "@/lib/auth/identity"
import { adminApiStatus, adminPageGate, decideDemoAdmin, type DemoAdminDecision } from "@/lib/demo/admin-gate"
import { demoFixtureEnabled } from "@/lib/demo/fixture-mode"
import { createAdminClient } from "@/lib/supabase/admin"

const FIXTURE_DECISION: DemoAdminDecision = {
  status: "authorized",
  userId: "fixture-admin",
  teamMemberId: "fixture-team",
}

function allowlist() {
  const value = isolatedRuntime() ? undefined : process.env.MOUNTLINE_ADMIN_CLERK_USER_ID?.trim()
  return value || null
}

function supabaseConfigured() {
  return Boolean(databaseCredentials())
}

export async function getDemoAdminAccess(identity?: AuthenticatedIdentity | null): Promise<DemoAdminDecision> {
  if (demoFixtureEnabled()) return FIXTURE_DECISION
  const resolved = identity === undefined ? await getServerIdentity() : identity
  const allowlistUserId = allowlist()
  if (!resolved) return decideDemoAdmin({ allowlistUserId, identity: null, teamMember: null })
  if (!allowlistUserId || resolved.userId !== allowlistUserId) {
    return decideDemoAdmin({ allowlistUserId, identity: { userId: resolved.userId }, teamMember: null })
  }
  if (!supabaseConfigured()) {
    return decideDemoAdmin({ allowlistUserId, identity: { userId: resolved.userId }, teamMember: null, lookupFailed: true })
  }
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from("team_members")
    .select("id, role, status, clerk_user_id")
    .eq("clerk_user_id", resolved.userId)
    .eq("status", "active")
    .limit(1)
  if (error) {
    console.error("[demo] Admin lookup failed:", error.message)
    return decideDemoAdmin({ allowlistUserId, identity: { userId: resolved.userId }, teamMember: null, lookupFailed: true })
  }
  const row = data?.[0]
  return decideDemoAdmin({
    allowlistUserId,
    identity: { userId: resolved.userId },
    teamMember: row
      ? { id: row.id, role: row.role, status: row.status, clerkUserId: row.clerk_user_id }
      : null,
  })
}

export async function requireDemoAdmin(returnTo = "/demo") {
  const decision = await getDemoAdminAccess()
  const gate = adminPageGate(decision, returnTo)
  if (gate.kind === "redirect") redirect(gate.to)
  if (gate.kind === "not_found") notFound()
  return gate
}

export async function requireDemoAdminApi() {
  const decision = await getDemoAdminAccess()
  const status = adminApiStatus(decision)
  if (status === 200 && decision.status === "authorized") return { decision, response: null }
  return {
    decision,
    response: NextResponse.json({ error: status === 401 ? "Unauthorized" : "Not found" }, { status }),
  }
}

export async function asDemoAdmin() {
  const decision = await getDemoAdminAccess()
  if (decision.status !== "authorized") {
    const status = adminApiStatus(decision)
    return { ok: false as const, status, error: status === 401 ? "Sign in required." : "Not available." }
  }
  return { ok: true as const, userId: decision.userId, teamMemberId: decision.teamMemberId }
}
