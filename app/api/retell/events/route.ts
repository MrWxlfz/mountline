import { NextResponse } from "next/server"
import { parseRetellCallEvent } from "@/lib/demo/events"
import { applyCallEvent } from "@/lib/demo/store"
import { authorizeRetellWebhook } from "@/lib/demo/webhook"

export const dynamic = "force-dynamic"

export async function POST(request: Request) {
  const raw = await request.text()
  const authorized = authorizeRetellWebhook(raw, process.env.RETELL_API_KEY, request.headers.get("x-retell-signature"))
  if (!authorized.ok) return NextResponse.json({ error: "Unauthorized" }, { status: authorized.status })

  const event = parseRetellCallEvent(authorized.body)
  if (!event) return NextResponse.json({ stored: false, error: "Unrecognized event" }, { status: 400 })
  if ("ignored" in event) return NextResponse.json({ stored: false, ignored: true })

  try {
    const result = await applyCallEvent(event)
    if (!result.ok) {
      const status = result.reason === "not_configured" ? 200 : 503
      return NextResponse.json({ stored: false, reason: result.reason }, { status })
    }
    return NextResponse.json({ stored: true })
  } catch (error) {
    console.error("[demo] event", error instanceof Error ? error.message : "failed")
    return NextResponse.json({ stored: false }, { status: 503 })
  }
}
