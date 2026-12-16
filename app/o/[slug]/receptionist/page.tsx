import { notFound } from "next/navigation"
import { OwnerFrame } from "@/components/owner/frame"
import { OwnerPasscode } from "@/components/owner/passcode"
import { ReceptionistHome } from "@/components/owner/receptionist-panel"
import { isOwnerSlug } from "@/lib/demo/owner-access"
import { openOwner } from "@/lib/demo/owner-gate"
import { fixtureViewOptions, loadOwnerView } from "@/lib/demo/owner-view"
import { getProfileBySlug } from "@/lib/demo/store"

export const dynamic = "force-dynamic"

export default async function ReceptionistPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ state?: string }>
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
  return (
    <OwnerFrame view={view}>
      <ReceptionistHome view={view} />
    </OwnerFrame>
  )
}
