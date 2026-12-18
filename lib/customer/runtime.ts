import "server-only"
import { createHmac, randomBytes } from "node:crypto"
import { cookies } from "next/headers"
import { customerDb, customerEnabled, localAcceptance } from "@/lib/console/customers"
import { readOwnerSession, signOwnerSession, resolveOwnerSecret, hashIp, clientIp } from "@/lib/demo/owner-access"
import { headers } from "next/headers"
import { createInviteToken, hashInviteToken, INVITE_TOKEN_RE } from "@/lib/demo/invite-token"
import { z } from "zod"

export const addressPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
export const settingsSchema = z
  .object({
    greeting: z.string().trim().min(3).max(280),
    hours: z.string().trim().min(3).max(500),
    services: z.string().trim().min(2).max(1600),
    faqs: z.string().trim().max(3000),
    after: z.string().trim().min(3).max(500),
  })
  .strict()
export type Settings = z.infer<typeof settingsSchema>

function key() {
  const base = resolveOwnerSecret()
  if (!base || !customerEnabled()) return null
  return createHmac("sha256", base).update("customer-session/v1").digest("hex")
}
function codeHash(code: string, slug: string, secret: string) {
  return createHmac("sha256", secret)
    .update("passcode/" + slug + "/" + code)
    .digest("hex")
}
export function material(slug: string) {
  const secret = key()
  if (!secret) throw new Error("Owner signing unavailable")
  const token = createInviteToken(),
    code = randomBytes(8).toString("hex")
  return { token, code, args: { digest: hashInviteToken(token), code: codeHash(code, slug, secret) } }
}
export async function rpc(name: string, params: Record<string, unknown>) {
  const { data, error } = await customerDb().rpc(name, params)
  if (error) throw new Error("Customer operation could not be confirmed")
  return data
}
const cookie = "ml_customer"
function options(slug: string) {
  return { httpOnly: true, sameSite: "lax" as const, secure: !localAcceptance(), path: "/w/" + slug }
}
export async function exchange(slug: string, value: string) {
  const secret = key()
  if (!secret || typeof slug !== "string" || !addressPattern.test(slug) || slug.length > 64) return false
  const h = await headers()
  const args = INVITE_TOKEN_RE.test(value)
    ? { digest: hashInviteToken(value) }
    : /^[0-9a-f]{16}$/i.test(value)
      ? {
          code: codeHash(value.toLowerCase(), slug, secret),
          requester: hashIp(clientIp(h.get("x-forwarded-for"), h.get("x-real-ip")), secret),
        }
      : null
  if (!args) return false
  const result = await rpc("customer_owner", { address: slug, op: "exchange", args })
  if (!result) return false
  const exp = Math.min(Date.parse(result.expires), Date.now() + 86400000)
  const token = signOwnerSession({ profileId: result.workspace, accessId: result.grant, slug, exp }, secret)
  ;(await cookies()).set(cookie, token, { ...options(slug), expires: new Date(exp) })
  return true
}
export async function clear(slug: string) {
  if (addressPattern.test(slug)) (await cookies()).set(cookie, "", { ...options(slug), maxAge: 0 })
}
export async function owner(
  slug: string,
  op: "settings" | "read" | "status" | "callback" | "support" | "alerts" | "pause",
  values: Record<string, unknown> = {},
) {
  const secret = key()
  if (!secret || !addressPattern.test(slug)) return null
  const session = readOwnerSession((await cookies()).get(cookie)?.value ?? "", secret, Date.now())
  if (!session || session.slug !== slug) return null
  return rpc("customer_owner", {
    address: slug,
    op,
    args: { ...values, workspace: session.profileId, grant: session.accessId },
  })
}
