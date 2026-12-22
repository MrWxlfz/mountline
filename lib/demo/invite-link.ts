import "server-only"

import { accessAllows, isOwnerSlug } from "./owner-access.ts"
import { hashInviteToken, INVITE_TOKEN_RE, inviteTokenMatches } from "./invite-token.ts"
import { accessByTokenHash, getProfileBySlug } from "./store.ts"

/** A read. Unfurlers and the landing page use this. It does not exchange or revoke the token. */
export async function readInvite(slug: string, token: string): Promise<{ shop: string } | null> {
  if (!isOwnerSlug(slug) || !INVITE_TOKEN_RE.test(token)) return null
  const access = await accessByTokenHash(hashInviteToken(token))
  if (!access.ok || !access.data?.tokenHash) return null
  if (accessAllows(access.data, Date.now()) !== "ok") return null
  if (!inviteTokenMatches(token, access.data.tokenHash)) return null
  const profile = await getProfileBySlug(slug)
  if (!profile.ok || profile.data.profile.status === "archived" || profile.data.id !== access.data.profileId) return null
  const shop = profile.data.profile.businessName.replace(/\s+/g, " ").trim()
  return shop ? { shop } : null
}
