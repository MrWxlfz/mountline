import { PUBLIC_SAM_AGENT_ID, PUBLIC_SAM_NUMBER } from "./phones.ts"
import type { DemoBrief } from "./prompt.ts"

const BRIEF_LIMIT = 12_000

export function demoWebCallRequest(input: {
  agentId: string
  brief: DemoBrief
  businessName: string
  metadata: Record<string, string>
  webhookUrl: string | null
}) {
  if (input.agentId === PUBLIC_SAM_AGENT_ID) {
    return { ok: false as const, error: "The demo portal will not use the public Sam agent." }
  }
  const brief = input.brief.brief.length <= BRIEF_LIMIT ? input.brief.brief : `${input.brief.brief.slice(0, BRIEF_LIMIT - 24)}\n[brief truncated]\n`
  const variables: Record<string, string> = {
    business_brief: brief,
    business_name: input.businessName,
    greeting_tail: input.brief.greeting,
  }
  const agent: Record<string, unknown> = {
    max_call_duration_ms: 180_000,
    boosted_keywords: input.brief.keywords.slice(0, 20),
  }
  if (input.brief.fields.length) agent.post_call_analysis_data = input.brief.fields
  if (input.webhookUrl && input.webhookUrl.startsWith("https://") && !input.webhookUrl.includes(PUBLIC_SAM_NUMBER)) {
    agent.webhook_url = input.webhookUrl
  }
  return {
    ok: true as const,
    body: {
      agent_id: input.agentId,
      retell_llm_dynamic_variables: variables,
      metadata: input.metadata,
      agent_override: {
        agent,
        retell_llm: { begin_message: input.brief.greeting },
      },
    },
  }
}

export function eventsWebhookUrl() {
  const site = process.env.MOUNTLINE_SITE_URL?.trim()
  const vercel = process.env.VERCEL_URL?.trim()
  const base = site || (vercel ? `https://${vercel}` : "")
  if (!base.startsWith("https://")) return null
  return `${base.replace(/\/$/, "")}/api/retell/events`
}
