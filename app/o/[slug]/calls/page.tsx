import { notFound } from "next/navigation"
import { CallsView } from "@/components/owner/calls-view"
import { OwnerFrame } from "@/components/owner/frame"
import { OwnerPasscode } from "@/components/owner/passcode"
import { isOwnerSlug } from "@/lib/demo/owner-access"
import { openOwner } from "@/lib/demo/owner-gate"
import { fixtureViewOptions, loadOwnerView } from "@/lib/demo/owner-view"
import { getProfileBySlug } from "@/lib/demo/store"

export const dynamic = "force-dynamic"

export default async function CallsPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ filter?: string; state?: string }>
}) {
  const { slug } = await params
  const query = await searchParams
  if (!isOwnerSlug(slug)) notFound()
  const opened = await openOwner(slug)
  if (!opened) {
    const named = await getProfileBySlug(slug)
    return <OwnerPasscode slug={slug} shopName={named.ok ? named.data.profile.businessName : ""} />
  }
  const view = await loadOwnerView(opened, new Date(), fixtureViewOptions(query.state))
  const filter = query.filter === "all" || query.filter === "callback" ? query.filter : view.callbacks.length > 0 ? "callback" : "all"
  return (
    <OwnerFrame view={view}>
      <CallsView view={view} filter={filter} />
    </OwnerFrame>
  )
}
