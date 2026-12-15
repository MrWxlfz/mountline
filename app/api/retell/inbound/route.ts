import { NextResponse } from "next/server"
import { buildDemoBrief } from "@/lib/demo/prompt"
import { demoRetellConfig } from "@/lib/demo/retell"
import { activeDialIn } from "@/lib/demo/store"
import { authorizeRetellWebhook, buildInboundResponse } from "@/lib/demo/webhook"
import { eventsWebhookUrl } from "@/lib/demo/call-request"

export const dynamic = "force-dynamic"

export async function POST(request: Request) {
  const raw = await request.text()
  const authorized = authorizeRetellWebhook(raw, process.env.RETELL_API_KEY, request.headers.get("x-retell-signature"))
  if (!authorized.ok) return NextResponse.json({ error: "Unauthorized" }, { status: authorized.status })

  const config = demoRetellConfig()
  const dialIn = process.env.DEMO_DIAL_IN_ENABLED === "1"
  const active = dialIn ? await activeDialIn() : { ok: true as const, data: null }
  const profile = active.ok ? active.data : null
  const brief = profile ? buildDemoBrief(profile.profile.profile) : null
  const body = buildInboundResponse({
    dialInEnabled: Boolean(dialIn && profile),
    agentId: config.ready ? config.agentId : null,
    profile: profile ? profile.profile.profile : null,
    profileId: profile ? profile.profile.id : null,
    sessionId: profile ? profile.session.id : null,
    brief: brief?.brief ?? null,
    keywords: brief?.keywords ?? [],
    fields: brief?.fields ?? [],
    webhookUrl: eventsWebhookUrl(),
  })
  return NextResponse.json(body)
}
