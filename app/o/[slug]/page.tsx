import { notFound } from "next/navigation"
import { OwnerHome } from "@/components/owner/home"
import { OwnerPasscode } from "@/components/owner/passcode"
import { hoursRows } from "@/lib/demo/hours"
import { isOwnerSlug } from "@/lib/demo/owner-access"
import { activeCall, chicagoGreeting, daysRemaining, minutesUsed } from "@/lib/demo/owner-copy"
import { openOwner } from "@/lib/demo/owner-gate"
import { collectLabels } from "@/lib/demo/schema"
import { getProfileBySlug, listProfileCalls } from "@/lib/demo/store"

export default async function OwnerPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (!isOwnerSlug(slug)) notFound()
  const opened = await openOwner(slug)
  if (!opened) {
    const named = await getProfileBySlug(slug)
    return <OwnerPasscode slug={slug} shopName={named.ok ? named.data.profile.businessName : ""} />
  }
  const shop = opened.profile.profile
  const calls = await listProfileCalls(opened.profile.id)
  const all = calls.ok ? calls.data : []
  const now = new Date().getTime()
  const live = activeCall(all, now)
  const recent = all
    .filter((call) => call.id !== live?.id && call.status !== "in_progress" && call.status !== "starting")
    .slice(0, 5)
  const collects = [...shop.collects.map((id) => collectLabels[id]), ...(shop.collectCustom ? [shop.collectCustom] : [])]
  return (
    <OwnerHome
      slug={slug}
      greeting={chicagoGreeting(new Date(now), shop.ownerFirstName)}
      owner={shop.ownerFirstName}
      shop={shop.businessName}
      paused={opened.profile.paused}
      live={live?.startedAt ? { startedAt: live.startedAt, status: live.status, callerLast4: live.callerLast4 } : null}
      calls={recent.map((call) => ({
        id: call.id,
        at: call.startedAt ?? call.endedAt ?? new Date(now).toISOString(),
        durationMs: call.durationMs,
        summary: call.summary || "Sam took the request.",
        sample: call.id.startsWith("sample-"),
      }))}
      hours={hoursRows(shop.hours)}
      services={[...shop.services]}
      area={[...shop.serviceArea]}
      collects={collects}
      minutes={minutesUsed(all.map((call) => call.durationMs))}
      daysLeft={daysRemaining(opened.access.createdAt, now)}
    />
  )
}
