import { ownerIconPng } from "@/lib/demo/icon-png"
import { isOwnerSlug } from "@/lib/demo/owner-access"

export const dynamic = "force-dynamic"

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params
  if (!isOwnerSlug(slug)) return new Response("Not found", { status: 404 })
  const requestUrl = new URL(_request.url)
  const asked = Number(requestUrl.searchParams.get("size") || "180")
  const size = asked === 192 || asked === 512 ? asked : 180
  const png = ownerIconPng(size, requestUrl.searchParams.get("maskable") === "1")
  return new Response(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=86400",
    },
  })
}
