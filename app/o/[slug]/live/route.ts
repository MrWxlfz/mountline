import { NextResponse } from "next/server"
import { demoFixtureEnabled } from "@/lib/demo/fixture-mode"
import { activeCall } from "@/lib/demo/owner-copy"
import { openOwner } from "@/lib/demo/owner-gate"
import { hoursPhrase, receptionistPresence } from "@/lib/demo/receptionist-status"
import { activeDialIn, listLineSessions, listProfileCalls } from "@/lib/demo/store"

export const dynamic = "force-dynamic"

const noStore = { "Cache-Control": "private, no-store" }

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params
  const opened = await openOwner(slug)
  if (!opened) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: noStore })
  const now = new Date()
  const [calls, dial, sessions] = await Promise.all([listProfileCalls(opened.scope.id), activeDialIn(), listLineSessions()])
  if (!calls.ok || !dial.ok || !sessions.ok) return NextResponse.json({ error: "Status unavailable" }, { status: 503, headers: noStore })
  const live = calls.ok && !demoFixtureEnabled() ? activeCall(calls.data, now.getTime()) : null
  const mine = sessions.ok ? sessions.data.find((session) => session.profileId === opened.profile.id) ?? null : null
  const shop = opened.profile.profile
  const presence = receptionistPresence({
    paused: opened.profile.paused,
    archived: shop.status === "archived",
    dialInEnabled: process.env.DEMO_DIAL_IN_ENABLED === "1",
    sessionConfigured: Boolean(mine && !mine.endedAt && mine.dialInActive),
    expired: Boolean(mine?.dialInExpiresAt && Date.parse(mine.dialInExpiresAt) <= now.getTime()),
    onDemoLine: Boolean(dial.ok && dial.data && dial.data.profile.id === opened.profile.id),
    hoursDetail: hoursPhrase(shop.hours, shop.timezone, now),
  })
  const shown = live?.startedAt
    ? { ...presence, state: "call" as const, label: "On a call now", detail: live.callerLast4 ? `Caller ••${live.callerLast4}` : "Caller" }
    : presence
  return NextResponse.json({
    live: live?.startedAt ? { startedAt: live.startedAt, status: live.status, callerLast4: live.callerLast4 } : null,
    paused: opened.profile.paused,
    presence: shown,
  }, { headers: noStore })
}
