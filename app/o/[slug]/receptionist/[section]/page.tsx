import { notFound } from "next/navigation"
import { OwnerFrame } from "@/components/owner/frame"
import { OwnerPasscode } from "@/components/owner/passcode"
import { ReceptionEditor } from "@/components/owner/receptionist-panel"
import { isReceptionSection } from "@/lib/demo/reception-sections"
import { isOwnerSlug } from "@/lib/demo/owner-access"
import { openOwner } from "@/lib/demo/owner-gate"
import { loadOwnerView } from "@/lib/demo/owner-view"
import { getProfileBySlug } from "@/lib/demo/store"

export const dynamic = "force-dynamic"

export default async function ReceptionSectionPage({ params }: { params: Promise<{ slug: string; section: string }> }) {
  const { slug, section } = await params
  if (!isOwnerSlug(slug) || !isReceptionSection(section)) notFound()
  const opened = await openOwner(slug)
  if (!opened) {
    const named = await getProfileBySlug(slug)
    return <OwnerPasscode slug={slug} shopName={named.ok ? named.data.profile.businessName : ""} />
  }
  const view = await loadOwnerView(opened)
  return (
    <OwnerFrame view={view}>
      <ReceptionEditor view={view} section={section} />
    </OwnerFrame>
  )
}
