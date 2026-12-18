import { notFound, redirect } from "next/navigation"
import { OwnerFrame } from "@/components/owner/frame"
import { Overview } from "@/components/owner/overview"
import { OwnerPasscode } from "@/components/owner/passcode"
import { isOwnerSlug } from "@/lib/demo/owner-access"
import { openOwner } from "@/lib/demo/owner-gate"
import { demoFixtureEnabled } from "@/lib/demo/fixture-mode"
import { fixtureViewOptions, loadWorkspaceView } from "@/lib/demo/owner-view"
import { getProfileBySlug } from "@/lib/demo/store"

export const dynamic = "force-dynamic"

export default async function OwnerPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ tab?: string; call?: string; filter?: string; state?: string }>
}) {
  const { slug } = await params
  const query = await searchParams
  if (demoFixtureEnabled() && query.state === "loading") {
    await new Promise((resolve) => setTimeout(resolve, 8000))
  }
  if (query.tab === "calls") redirect(`/o/${slug}/calls`)
  if (query.tab === "messages") redirect(`/o/${slug}/calls?filter=callback`)
  if (query.tab === "receptionist") redirect(`/o/${slug}/receptionist`)
  if (query.tab === "support") redirect(`/o/${slug}/settings/help`)
  if (query.tab === "account") redirect(`/o/${slug}/settings`)
  if (query.call) redirect(`/o/${slug}/calls/${query.call}`)
  if (!isOwnerSlug(slug)) notFound()
  const opened = await openOwner(slug)
  if (!opened) {
    const named = await getProfileBySlug(slug)
    return <OwnerPasscode slug={slug} shopName={named.ok ? named.data.profile.businessName : ""} />
  }
  const view = await loadWorkspaceView(opened, new Date(), fixtureViewOptions(query.state))
  return (
    <OwnerFrame view={view}>
      <Overview view={view} />
    </OwnerFrame>
  )
}
