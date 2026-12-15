import { createHmac, timingSafeEqual } from "node:crypto"
import { AI_RECORDING_DISCLOSURE } from "./disclosure.ts"
import { PUBLIC_SAM_AGENT_ID } from "./phones.ts"
import type { DemoProfile } from "./schema.ts"

const MAX_SKEW_MS = 5 * 60 * 1000
const BRIEF_LIMIT = 12_000

export function signRetellWebhook(rawBody: string, apiKey: string, timestamp = Date.now()) {
  const digest = createHmac("sha256", apiKey).update(rawBody + String(timestamp)).digest("hex")
  return `v=${timestamp},d=${digest}`
}

/** Retell's X-Retell-Signature: v={unix ms},d={hmac sha256 hex of rawBody + timestamp}. */
export function verifyRetellSignature(rawBody: string, apiKey: string | null | undefined, signature: string | null | undefined, now = Date.now()) {
  if (!apiKey || !signature) return false
  const match = signature.trim().match(/^v=(\d+),d=([0-9a-f]+)$/i)
  if (!match) return false
  const timestamp = Number(match[1])
  const digest = match[2]
  if (!Number.isFinite(timestamp) || Math.abs(now - timestamp) > MAX_SKEW_MS) return false
  const expected = createHmac("sha256", apiKey).update(rawBody + String(timestamp)).digest("hex")
  const left = Buffer.from(digest.toLowerCase())
  const right = Buffer.from(expected)
  if (left.length !== right.length) return false
  return timingSafeEqual(left, right)
}

export function authorizeRetellWebhook(rawBody: string, apiKey: string | null | undefined, signature: string | null | undefined, now = Date.now()) {
  if (!verifyRetellSignature(rawBody, apiKey, signature, now)) {
    return { ok: false as const, status: 401 as const }
  }
  try {
    return { ok: true as const, body: JSON.parse(rawBody) as unknown }
  } catch {
    return { ok: false as const, status: 400 as const }
  }
}

export type InboundResponse = {
  call_inbound: {
    override_agent_id?: string
    dynamic_variables?: Record<string, string>
    metadata?: Record<string, string>
    agent_override?: {
      agent?: Record<string, unknown>
      retell_llm?: { begin_message: string }
    }
  }
}

const genericBrief = [
  "You are Sam, an AI receptionist on a Mountline demo line. This call is recorded. You already said so.",
  "No specific business is active on this line right now.",
  "You do not book appointments, quote prices, or send texts.",
  "Take the caller's request and say the Mountline team will get the details.",
].join(" ")

export function buildInboundResponse(input: {
  dialInEnabled: boolean
  agentId: string | null
  profile: DemoProfile | null
  profileId: string | null
  sessionId: string | null
  brief: string | null
  keywords: string[]
  fields: unknown[]
  webhookUrl: string | null
}): InboundResponse {
  const agentId = input.agentId && input.agentId !== PUBLIC_SAM_AGENT_ID ? input.agentId : null
  if (!agentId) return { call_inbound: {} }
  const active = input.dialInEnabled && input.profile && input.profileId && input.sessionId
  const greeting = active ? input.profile!.greeting : `${AI_RECORDING_DISCLOSURE} Thanks for calling Mountline. What can I help with?`
  const brief = clip(active ? input.brief || genericBrief : genericBrief, BRIEF_LIMIT)
  const dynamic_variables: Record<string, string> = {
    business_brief: brief,
    business_name: active ? input.profile!.spokenName || input.profile!.businessName : "Mountline",
    greeting_tail: greeting,
  }
  const agent: Record<string, unknown> = {
    voice_id: active ? input.profile!.voiceId : "11labs-Grace",
    max_call_duration_ms: 180_000,
    boosted_keywords: (active ? input.keywords : ["Mountline", "Sam"]).slice(0, 20),
  }
  if (active && input.fields.length) agent.post_call_analysis_data = input.fields
  if (input.webhookUrl) agent.webhook_url = input.webhookUrl
  return {
    call_inbound: {
      override_agent_id: agentId,
      dynamic_variables,
      ...(active
        ? { metadata: { profile_id: input.profileId!, session_id: input.sessionId!, source: "mountline-demo-portal" } }
        : { metadata: { source: "mountline-demo-portal" } }),
      agent_override: {
        agent,
        retell_llm: { begin_message: greeting },
      },
    },
  }
}

function clip(value: string, max: number) {
  if (value.length <= max) return value
  return `${value.slice(0, max - 24)}\n[brief truncated]\n`
}
