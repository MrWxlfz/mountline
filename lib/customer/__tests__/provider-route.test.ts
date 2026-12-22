import assert from "node:assert/strict"
import { register } from "node:module"
import test, { before } from "node:test"

register("./load-provider.mjs", import.meta.url)

process.env.DEMO_PORTAL_FIXTURE = "1"
process.env.MOUNTLINE_LOCAL_ACCEPTANCE = "1"
delete process.env.VERCEL
delete process.env.VERCEL_ENV

const webhook = "http://127.0.0.1:3541/api/customer/retell"
const prompt = "{{mountline_business}}"

function isolatedLine(overrides: Record<string, unknown> = {}) {
  return {
    phone_number: "+18175550123",
    inbound_webhook_url: webhook,
    inbound_fallback_enabled: false,
    ...overrides,
  }
}

function publishedAgent() {
  return {
    agent_id: "agent_cedar",
    voice_id: "review",
    is_published: true,
    version: 3,
    webhook_url: webhook,
    post_call_analysis_data: [
      { name: "callback_requested", type: "boolean" },
      { name: "callback_number", type: "string" },
      { name: "caller_name", type: "string" },
    ],
    response_engine: { type: "retell-llm", llm_id: "llm_cedar" },
  }
}

function mockReads(line: Record<string, unknown>) {
  globalThis.fetch = (async (input: string | URL) => {
    const path = new URL(String(input)).pathname
    const data = path.startsWith("/get-phone-number/")
      ? line
      : path.startsWith("/get-agent/")
        ? publishedAgent()
        : path.startsWith("/get-retell-llm/")
          ? { llm_id: "llm_cedar", general_prompt: prompt }
          : null
    return { ok: Boolean(data), json: async () => data } as Response
  }) as typeof fetch
}

let verifyRoute: (slug: string) => Promise<{ agent: string; phone: string }>

before(async () => {
  ;({ verifyRoute } = await import("../provider.ts"))
})

async function accepts(line: Record<string, unknown>) {
  mockReads(line)
  const result = await verifyRoute("cedar-test")
  assert.equal(result.agent, "agent_cedar")
  assert.equal(result.phone, "+18175550123")
}

async function rejects(line: Record<string, unknown>) {
  mockReads(line)
  await assert.rejects(() => verifyRoute("cedar-test"), { message: "Unverified receptionist" })
}

test("verifyRoute accepts omitted, null, or empty inbound and outbound agent lists", async () => {
  await accepts(isolatedLine())
  await accepts(isolatedLine({ inbound_agents: null, outbound_agents: null }))
  await accepts(isolatedLine({ inbound_agents: [], outbound_agents: [] }))
  await accepts(isolatedLine({ inbound_agents: null, outbound_agents: [] }))
  await accepts(isolatedLine({ inbound_agents: [], outbound_agents: null }))
  await accepts(isolatedLine({ outbound_agents: [] }))
  await accepts(isolatedLine({ inbound_agents: [] }))
})

test("verifyRoute rejects assigned agents, fallback numbers, and invalid agent list values", async () => {
  await rejects(isolatedLine({ inbound_agents: [{ agent_id: "agent_other", weight: 1 }] }))
  await rejects(isolatedLine({ outbound_agents: [{ agent_id: "agent_other", weight: 1 }] }))
  await rejects(isolatedLine({ inbound_agents: "agent_other" }))
  await rejects(isolatedLine({ outbound_agents: { agent_id: "agent_other" } }))
  await rejects(isolatedLine({ inbound_agents: true }))
  await rejects(isolatedLine({ outbound_agents: 1 }))
  await rejects(isolatedLine({ inbound_agents: false }))
  await rejects(isolatedLine({ outbound_agents: "" }))
  await rejects(isolatedLine({ inbound_agent_id: "agent_cedar" }))
  await rejects(isolatedLine({ outbound_agent_id: "agent_cedar" }))
  await rejects(isolatedLine({ fallback_number: "+18175550999" }))
})
