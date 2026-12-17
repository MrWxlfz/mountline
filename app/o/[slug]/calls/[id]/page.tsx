import { notFound } from "next/navigation"
import { CallsView } from "@/components/owner/calls-view"
import { OwnerFrame } from "@/components/owner/frame"
import { OwnerPasscode } from "@/components/owner/passcode"
import { isOwnerSlug } from "@/lib/demo/owner-access"
import { openOwner } from "@/lib/demo/owner-gate"
import { fixtureViewOptions, loadWorkspaceView } from "@/lib/demo/owner-view"
import { getProfileBySlug } from "@/lib/demo/store"

export const dynamic = "force-dynamic"

export default async function CallPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; id: string }>
  searchParams: Promise<{ state?: string }>
}) {
  const { slug, id } = await params
  const query = await searchParams
  if (!isOwnerSlug(slug)) notFound()
  const opened = await openOwner(slug)
  if (!opened) {
    const named = await getProfileBySlug(slug)
    return <OwnerPasscode slug={slug} shopName={named.ok ? named.data.profile.businessName : ""} />
  }
  const view = await loadWorkspaceView(opened, new Date(), fixtureViewOptions(query.state))
  const call = [...view.calls, ...view.examples].find((item) => item.id === id)
  if (!call && !view.callsError) notFound()
  return (
    <OwnerFrame view={view}>
      <CallsView view={view} filter="all" deepId={id} />
    </OwnerFrame>
  )
}
