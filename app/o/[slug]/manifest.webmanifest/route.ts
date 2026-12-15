import { isOwnerSlug } from "@/lib/demo/owner-access"
import { getProfileBySlug } from "@/lib/demo/store"

export const dynamic = "force-dynamic"

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params
  if (!isOwnerSlug(slug)) return new Response("Not found", { status: 404 })
  const profile = await getProfileBySlug(slug)
  const name = profile.ok ? profile.data.profile.businessName : "Sam"
  const short = name.length <= 12 ? name : `${name.slice(0, 11).trimEnd()}…`
  const body = {
    name,
    short_name: short,
    display: "standalone",
    start_url: `/o/${slug}`,
    scope: `/o/${slug}`,
    theme_color: "#f2f2f7",
    background_color: "#f2f2f7",
    icons: [{ src: `/o/${slug}/icon`, sizes: "180x180", type: "image/png", purpose: "any" }],
  }
  return Response.json(body, {
    headers: { "Content-Type": "application/manifest+json", "Cache-Control": "private, no-store" },
  })
}
