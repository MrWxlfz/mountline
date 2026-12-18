import "server-only"
import { bindWorkspace, type BoundWorkspace } from "../workspaces/scope.ts"

import { accessAllows, canReadProfile, isOwnerSlug } from "./owner-access.ts"
import { readOwnerCookie } from "./owner-session.ts"
import { currentOwnerAccess, getProfileBySlug, type OwnerAccessRecord } from "./store.ts"
import type { DemoProfileRecord } from "./fixture.ts"

export type SalesSession = { profile: DemoProfileRecord; access: OwnerAccessRecord; scope: BoundWorkspace }

export async function openOwner(slug: string): Promise<SalesSession | null> {
  if (!isOwnerSlug(slug)) return null
  const profile = await getProfileBySlug(slug)
  if (!profile.ok || !profile.data.slug) return null
  const session = await readOwnerCookie(slug)
  const access = await currentOwnerAccess(profile.data.id)
  const row = access.ok ? access.data : null
  const now = Date.now()
  if (!session || !row || session.accessId !== row.id) return null
  if (accessAllows(row, now) !== "ok") return null
  if (!canReadProfile(session, { id: profile.data.id, slug: profile.data.slug }, now)) return null
  if (profile.data.profile.status === "archived") return null
  const scope = bindWorkspace(
    { namespace: "sales", kind: "demo", id: profile.data.id },
    { namespace: "sales", workspaceId: row.profileId, id: row.id, revokedAt: row.revokedAt, expiresAt: row.expiresAt },
    session.accessId, now,
  )
  return scope ? { profile: profile.data, access: row, scope } : null
}
