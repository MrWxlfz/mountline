import { notFound } from "next/navigation"
import { OwnerFrame } from "@/components/owner/frame"
import { OwnerPasscode } from "@/components/owner/passcode"
import { HelpPanel } from "@/components/owner/settings-panel"
import { isOwnerSlug } from "@/lib/demo/owner-access"
import { openOwner } from "@/lib/demo/owner-gate"
import { loadOwnerView } from "@/lib/demo/owner-view"
import { getProfileBySlug } from "@/lib/demo/store"

export const dynamic = "force-dynamic"

export default async function HelpPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (!isOwnerSlug(slug)) notFound()
  const opened = await openOwner(slug)
  if (!opened) {
    const named = await getProfileBySlug(slug)
    return <OwnerPasscode slug={slug} shopName={named.ok ? named.data.profile.businessName : ""} />
  }
  const view = await loadOwnerView(opened)
  return (
    <OwnerFrame view={view}>
      <HelpPanel view={view} />
    </OwnerFrame>
  )
}