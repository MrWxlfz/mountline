import { ownerShortName } from "@/lib/demo/invite"
import { isOwnerSlug } from "@/lib/demo/owner-access"
import { getProfileBySlug } from "@/lib/demo/store"

export const dynamic = "force-dynamic"

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params
  if (!isOwnerSlug(slug)) return new Response("Not found", { status: 404 })
  const profile = await getProfileBySlug(slug)
  const name = profile.ok ? profile.data.profile.businessName : "Sam"
  const short = ownerShortName(name)
  const body = {
    name,
    short_name: short,
    display: "standalone",
    start_url: `/o/${slug}`,
    scope: `/o/${slug}`,
    theme_color: "#000000",
    background_color: "#000000",
    icons: [
      { src: `/o/${slug}/icon?size=192`, sizes: "192x192", type: "image/png", purpose: "any" },
      { src: `/o/${slug}/icon?size=512`, sizes: "512x512", type: "image/png", purpose: "any" },
      { src: `/o/${slug}/icon?size=512&maskable=1`, sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  }
  return Response.json(body, {
    headers: { "Content-Type": "application/manifest+json", "Cache-Control": "private, no-store" },
  })
}
