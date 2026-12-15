import { ownerIconPng } from "@/lib/demo/icon-png"
import { isOwnerSlug } from "@/lib/demo/owner-access"

export const dynamic = "force-dynamic"

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params
  if (!isOwnerSlug(slug)) return new Response("Not found", { status: 404 })
  const png = ownerIconPng()
  return new Response(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=86400",
    },
  })
}
