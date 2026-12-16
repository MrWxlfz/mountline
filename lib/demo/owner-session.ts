import "server-only"

import { cookies, headers } from "next/headers"
import { clientIp, hashIp, isOwnerSlug, ownerCookieOptions, readOwnerSession, resolveOwnerSecret, type OwnerSession } from "./owner-access.ts"

export async function readOwnerCookie(slug: string): Promise<OwnerSession | null> {
  const secret = resolveOwnerSecret()
  if (!secret || !isOwnerSlug(slug)) return null
  const jar = await cookies()
  const token = jar.get("ml_owner")?.value
  if (!token) return null
  const session = readOwnerSession(token, secret, Date.now())
  if (!session || session.slug !== slug) return null
  return session
}

export async function writeOwnerCookie(slug: string, token: string, exp: number) {
  const jar = await cookies()
  jar.set("ml_owner", token, ownerCookieOptions(slug, exp, process.env.NODE_ENV === "production"))
}

export async function clearOwnerCookie(slug: string) {
  const jar = await cookies()
  jar.set("ml_owner", "", { ...ownerCookieOptions(slug, Date.now() - 60_000, process.env.NODE_ENV === "production"), maxAge: 0 })
}

export async function requestIpHash() {
  const secret = resolveOwnerSecret()
  if (!secret) return null
  const headerList = await headers()
  return hashIp(clientIp(headerList.get("x-forwarded-for"), headerList.get("x-real-ip")), secret)
}
