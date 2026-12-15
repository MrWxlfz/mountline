export type DemoTeamMember = {
  id: string
  role: string | null
  status: string | null
  clerkUserId: string | null
}

export type DemoAdminDecision =
  | { status: "unauthenticated" }
  | { status: "denied"; reason: "missing_env" | "not_allowlisted" | "not_admin" | "lookup_failed" }
  | { status: "authorized"; userId: string; teamMemberId: string }

/**
 * Both factors are required. The env allowlist is not editable from the database.
 * A team_members row with a null clerk_user_id never counts, even when the email would match.
 */
export function decideDemoAdmin(input: {
  allowlistUserId: string | null
  identity: { userId: string } | null
  teamMember: DemoTeamMember | null
  lookupFailed?: boolean
}): DemoAdminDecision {
  if (!input.identity) return { status: "unauthenticated" }
  const allowlist = input.allowlistUserId?.trim() || null
  if (!allowlist) return { status: "denied", reason: "missing_env" }
  if (input.identity.userId !== allowlist) return { status: "denied", reason: "not_allowlisted" }
  if (input.lookupFailed) return { status: "denied", reason: "lookup_failed" }
  const member = input.teamMember
  if (!member || member.clerkUserId !== input.identity.userId || member.status !== "active" || member.role !== "admin") {
    return { status: "denied", reason: "not_admin" }
  }
  return { status: "authorized", userId: input.identity.userId, teamMemberId: member.id }
}

export function adminPageGate(decision: DemoAdminDecision, returnTo = "/demo"):
  | { kind: "redirect"; to: string }
  | { kind: "not_found" }
  | { kind: "allow"; userId: string; teamMemberId: string } {
  if (decision.status === "unauthenticated") {
    return { kind: "redirect", to: `/demo/sign-in?redirect_url=${encodeURIComponent(returnTo)}` }
  }
  if (decision.status === "denied") return { kind: "not_found" }
  return { kind: "allow", userId: decision.userId, teamMemberId: decision.teamMemberId }
}

export function adminApiStatus(decision: DemoAdminDecision) {
  if (decision.status === "unauthenticated") return 401
  if (decision.status === "denied") return 404
  return 200
}
