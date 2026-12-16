import { notFound } from "next/navigation"
import { OwnerDesk } from "@/components/owner/desk"
import { OwnerPasscode } from "@/components/owner/passcode"
import { hoursRows } from "@/lib/demo/hours"
import { isOwnerSlug } from "@/lib/demo/owner-access"
import { activeCall, chicagoGreeting, daysRemaining, minutesUsed } from "@/lib/demo/owner-copy"
import { openOwner } from "@/lib/demo/owner-gate"
import { collectLabels } from "@/lib/demo/schema"
import { leadsFromCalls, liveCallFromRecord, sampleCalls } from "@/lib/demo/sample-data"
import { getProfileBySlug, listProfileCalls, listSupportMessages } from "@/lib/demo/store"

const tabs = ["home", "calls", "messages", "receptionist", "support", "account"] as const

export default async function OwnerPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ tab?: string; call?: string }>
}) {
  const { slug } = await params
  const query = await searchParams
  if (!isOwnerSlug(slug)) notFound()
  const opened = await openOwner(slug)
  if (!opened) {
    const named = await getProfileBySlug(slug)
    return <OwnerPasscode slug={slug} shopName={named.ok ? named.data.profile.businessName : ""} />
  }
  const shop = opened.profile.profile
  const calls = await listProfileCalls(opened.profile.id)
  const notes = await listSupportMessages(opened.profile.id)
  const all = calls.ok ? calls.data : []
  const now = new Date()
  const live = activeCall(all, now.getTime())
  const real = all.map((call) =>
    liveCallFromRecord({
      id: call.id,
      startedAt: call.startedAt,
      callerLast4: call.callerLast4,
      summary: call.summary,
      durationMs: call.durationMs,
      status: call.status,
      transcript: call.transcript,
      extracted: call.extracted,
    }),
  )
  const samples = sampleCalls(shop, opened.profile.id, now).slice().reverse()
  const byTime = (left: { at: string }, right: { at: string }) => right.at.localeCompare(left.at)
  const feed = [
    ...real.filter((call) => call.source === "live").sort(byTime),
    ...real.filter((call) => call.source === "line").sort(byTime),
    ...samples,
  ]
  const collects = [...shop.collects.map((id) => collectLabels[id]), ...(shop.collectCustom ? [shop.collectCustom] : [])]
  const tab = tabs.find((item) => item === query.tab) ?? "home"
  const app = opened.profile.ownerApp
  return (
    <OwnerDesk
      slug={slug}
      greeting={chicagoGreeting(now, shop.ownerFirstName)}
      owner={shop.ownerFirstName}
      shop={shop.businessName}
      city={shop.city}
      paused={opened.profile.paused}
      live={live?.startedAt ? { startedAt: live.startedAt, status: live.status, callerLast4: live.callerLast4 } : null}
      calls={feed}
      leads={leadsFromCalls(feed)}
      hours={hoursRows(shop.hours)}
      settings={{
        greetingTail: shop.greetingTail,
        spokenName: shop.spokenName,
        hours: shop.hours,
        faqs: shop.faqs.map((item) => ({ q: item.q, a: item.a })),
        services: [...shop.services],
        personality: shop.personality,
        voiceId: shop.voiceId,
        afterHours: app.afterHours,
        transferNumber: app.transferNumber,
        notifyEmail: app.notifyEmail,
        notifySummaries: app.notifySummaries,
      }}
      notes={notes.ok ? notes.data.map((note) => ({ id: note.id, message: note.message, createdAt: note.createdAt })) : []}
      doneIds={app.doneLeadIds}
      minutes={minutesUsed(all.map((call) => call.durationMs))}
      daysLeft={daysRemaining(opened.access.createdAt, now.getTime())}
      asks={collects.slice(0, 4).join(", ")}
      timeZone={shop.timezone}
      nowIso={now.toISOString()}
      initialTab={tab}
      initialCall={query.call ?? null}
    />
  )
}
