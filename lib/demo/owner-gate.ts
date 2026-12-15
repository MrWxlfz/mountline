import "server-only"

import { accessAllows, canReadProfile, isOwnerSlug } from "./owner-access.ts"
import { readOwnerCookie } from "./owner-session.ts"
import { currentOwnerAccess, getProfileBySlug, type OwnerAccessRecord } from "./store.ts"
import type { DemoProfileRecord } from "./fixture.ts"

export async function openOwner(slug: string): Promise<{ profile: DemoProfileRecord; access: OwnerAccessRecord } | null> {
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
  return { profile: profile.data, access: row }
}
