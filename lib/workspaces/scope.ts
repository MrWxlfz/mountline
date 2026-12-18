/** Constructed exclusively by the authenticated repository, never from a form or URL. */
export type Workspace =
  | { namespace: "sales"; id: string; kind: "demo" }
  | { namespace: "customer"; id: string; kind: "trial"; startsAt: number; endsAt: number }
  | { namespace: "customer"; id: string; kind: "production" }

export type Grant = {
  namespace: Workspace["namespace"]
  workspaceId: string
  id: string
  revokedAt: string | null
  expiresAt: string
}

export function bindWorkspace(target: Workspace, grant: Grant, sessionGrantId: string, now: number) {
  if (!target.id || !sessionGrantId || target.namespace !== grant.namespace || target.id !== grant.workspaceId ||
      grant.id !== sessionGrantId || grant.revokedAt !== null || !(Date.parse(grant.expiresAt) > now)) return null
  if (target.kind === "trial" && !(target.startsAt <= now && now < target.endsAt)) return null
  return Object.freeze({ ...target, grantId: grant.id })
}

export type BoundWorkspace = NonNullable<ReturnType<typeof bindWorkspace>>

export function ownsCallback(scope: BoundWorkspace, row: {
  namespace: Workspace["namespace"]
  workspaceId: string | null
  id: string
  complete: boolean
  followUp: boolean
}, requested: string) {
  return scope.namespace === row.namespace && scope.id === row.workspaceId && Boolean(requested)
    && row.id === requested && row.complete && row.followUp
}
