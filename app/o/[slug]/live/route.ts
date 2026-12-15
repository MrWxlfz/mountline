import { NextResponse } from "next/server"
import { activeCall } from "@/lib/demo/owner-copy"
import { openOwner } from "@/lib/demo/owner-gate"
import { listProfileCalls } from "@/lib/demo/store"

export const dynamic = "force-dynamic"

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params
  const opened = await openOwner(slug)
  if (!opened) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const calls = await listProfileCalls(opened.profile.id)
  const live = calls.ok ? activeCall(calls.data, new Date().getTime()) : null
  return NextResponse.json({
    live: live?.startedAt ? { startedAt: live.startedAt, status: live.status, callerLast4: live.callerLast4 } : null,
    paused: opened.profile.paused,
  })
}
