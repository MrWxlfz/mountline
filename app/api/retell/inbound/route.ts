import { NextResponse } from "next/server"
import { composeBusinessBrief } from "@/lib/demo/brief"
import { eventsWebhookUrl } from "@/lib/demo/call-request"
import { buildDemoBrief } from "@/lib/demo/prompt"
import { demoRetellConfig } from "@/lib/demo/retell"
import { activeDialIn } from "@/lib/demo/store"
import { authorizeRetellWebhook, buildInboundResponse } from "@/lib/demo/webhook"

export const dynamic = "force-dynamic"

export async function POST(request: Request) {
  const raw = await request.text()
  const authorized = authorizeRetellWebhook(raw, process.env.RETELL_API_KEY, request.headers.get("x-retell-signature"))
  if (!authorized.ok) return NextResponse.json({ error: "Unauthorized" }, { status: authorized.status })

  const config = demoRetellConfig()
  const dialIn = process.env.DEMO_DIAL_IN_ENABLED === "1"
  const active = dialIn ? await activeDialIn() : { ok: true as const, data: null }
  const profile = active.ok ? active.data : null
  const shop = profile?.profile.profile ?? null
  const studio = shop ? buildDemoBrief(shop) : null
  const body = buildInboundResponse({
    dialInEnabled: Boolean(dialIn && profile && !profile.profile.paused),
    agentId: config.ready ? config.agentId : null,
    profile: shop,
    profileId: profile ? profile.profile.id : null,
    sessionId: profile ? profile.session.id : null,
    brief: shop
      ? composeBusinessBrief({
          ...shop,
          afterHours: profile?.profile.ownerApp.afterHours,
          transferNumber: profile?.profile.ownerApp.transferNumber,
        })
      : null,
    keywords: studio?.keywords ?? [],
    fields: studio?.fields ?? [],
    webhookUrl: eventsWebhookUrl(),
    paused: Boolean(profile?.profile.paused),
  })
  return NextResponse.json(body)
}
