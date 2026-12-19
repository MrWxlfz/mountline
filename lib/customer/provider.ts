import "server-only"
import { createHash } from "node:crypto"
import { z } from "zod"
import { customerStorage, localAcceptance } from "@/lib/console/customers"
import { PUBLIC_SAM_AGENT_ID, PUBLIC_SAM_NUMBER, DEMO_PORTAL_NUMBER } from "@/lib/demo/phones"
import { lockedGreeting } from "@/lib/demo/disclosure"
import { settingsSchema } from "./runtime"

const bindingSchema = z.object({
  phone: z.string().regex(/^\+[1-9]\d{7,14}$/),
  agent: z.string().regex(/^agent_[A-Za-z0-9_-]+$/),
  engine: z.string().regex(/^[A-Za-z0-9_-]+$/),
  version: z.number().int().nonnegative(),
  voice: z.string().min(1),
  promptHash: z.string().regex(/^[a-f0-9]{64}$/),
})
export function providerKey() {
  if (localAcceptance()) return "local-signed-events-only"
  const mode = customerStorage()
  const key =
    mode === "production"
      ? process.env.CUSTOMER_RETELL_KEY
      : mode === "staging"
        ? process.env.STAGING_CUSTOMER_RETELL_KEY
        : null
  if (!key || key === process.env.RETELL_API_KEY || (mode === "staging" && key === process.env.CUSTOMER_RETELL_KEY))
    return null
  return key
}
function inventory() {
  if (localAcceptance())
    return {
      "cedar-test": {
        phone: "+18175550123",
        agent: "agent_cedar",
        engine: "llm_cedar",
        version: 3,
        voice: "review",
        promptHash: createHash("sha256").update("{{mountline_business}}").digest("hex"),
      },
    }
  const value =
    customerStorage() === "production" ? process.env.CUSTOMER_BINDINGS : process.env.STAGING_CUSTOMER_BINDINGS
  const rows = z.record(z.string(), bindingSchema).parse(JSON.parse(value || "{}"))
  for (const field of ["phone", "agent", "engine"] as const) {
    const ids = Object.values(rows).map((row) => row[field])
    if (new Set(ids).size !== ids.length) throw new Error("Duplicate resource")
  }
  return rows
}
export function resource(slug: string) {
  const rows: Record<string, z.infer<typeof bindingSchema>> = inventory()
  const b = Object.hasOwn(rows, slug) ? rows[slug] : null
  if (
    !b ||
    [PUBLIC_SAM_AGENT_ID, process.env.RETELL_DEMO_PORTAL_AGENT_ID].includes(b.agent) ||
    [PUBLIC_SAM_NUMBER, DEMO_PORTAL_NUMBER, process.env.RETELL_DEMO_PORTAL_NUMBER].includes(b.phone)
  )
    return null
  return b
}
export function approvedNumber(phone: string) {
  const rows = inventory()
  const slug = Object.keys(rows).find((id) => rows[id as keyof typeof rows]?.phone === phone)
  const entry = slug && resource(slug)
  if (!entry) return null
  const { engine, version, voice, promptHash, agent } = entry
  return { slug, agent, binding: { engine, version, voice, promptHash } }
}
export async function verifyRoute(slug: string) {
  const b = resource(slug),
    key = providerKey()
  const fail = () => {
    throw new Error("Unverified receptionist")
  }
  if (!b || !key) return fail()
  const webhook = localAcceptance()
    ? "http://127.0.0.1:3541/api/customer/retell"
    : customerStorage() === "production"
      ? process.env.CUSTOMER_WEBHOOK_URL
      : process.env.STAGING_CUSTOMER_WEBHOOK_URL
  if (
    !webhook ||
    (!localAcceptance() &&
      (!webhook.startsWith("https://") || new URL(webhook).pathname !== "/api/customer/retell"))
  )
    return fail()
  const read = async (path: string) => {
    const res = await fetch((localAcceptance() ? "http://127.0.0.1:3541" : "https://api.retellai.com") + path, {
      headers: { Authorization: "Bearer " + key },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(6000),
    })
    if (!res.ok) return fail()
    return res.json()
  }
  const [line, agent, engine] = await Promise.all([
    read("/get-phone-number/" + encodeURIComponent(b.phone)),
    read("/get-agent/" + b.agent + "?version=" + b.version),
    read("/get-retell-llm/" + b.engine + "?version=" + b.version),
  ])
  if (
    line.phone_number !== b.phone ||
    line.inbound_webhook_url !== webhook ||
    line.inbound_fallback_enabled !== false ||
    line.fallback_number ||
    (line.inbound_agents !== null && (!Array.isArray(line.inbound_agents) || line.inbound_agents.length)) ||
    line.inbound_agent_id ||
    line.outbound_agent_id ||
    (line.outbound_agents !== null && (!Array.isArray(line.outbound_agents) || line.outbound_agents.length)) ||
    agent.agent_id !== b.agent ||
    agent.version !== b.version ||
    !agent.is_published ||
    agent.voice_id !== b.voice ||
    agent.response_engine?.type !== "retell-llm" ||
    agent.response_engine.llm_id !== b.engine ||
    agent.webhook_url !== webhook ||
    !["callback_requested", "callback_number", "caller_name"].every((name) =>
      agent.post_call_analysis_data?.some(
        (field: { name: string; type: string }) =>
          field.name === name && field.type === (name === "callback_requested" ? "boolean" : "string"),
      ),
    ) ||
    engine.llm_id !== b.engine ||
    !engine.general_prompt?.includes("{{mountline_business}}") ||
    createHash("sha256").update(engine.general_prompt).digest("hex") !== b.promptHash
  )
    return fail()
  const { agent: agentId, phone, ...binding } = b
  return { agent: agentId, phone, binding }
}
export function inbound(
  row: {
    name: string
    slug: string
    agent: string
    zone: string
    binding: unknown
    seconds: number
    settings: unknown
  },
  phone: string,
) {
  const b = resource(row.slug),
    s = settingsSchema.parse(row.settings)
  const expected = b && { engine: b.engine, voice: b.voice, promptHash: b.promptHash, version: b.version }
  if (
    !b ||
    b.phone !== phone ||
    b.agent !== row.agent ||
    !expected ||
    Object.entries(expected).some(([k, v]) => (row.binding as Record<string, unknown>)?.[k] !== v)
  )
    return { reject: true }
  return {
    override_agent_id: b.agent,
    override_agent_version: b.version,
    dynamic_variables: { mountline_business: JSON.stringify({ business: row.name, timezone: row.zone, ...s }) },
    agent_override: {
      agent: { max_call_duration_ms: row.seconds * 1000 },
      retell_llm: { begin_message: lockedGreeting(s.greeting) },
    },
  }
}
