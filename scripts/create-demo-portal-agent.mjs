/**
 * Creates the Demo Portal Agent in Retell, once. Luke or Atlas runs this later, with approval.
 * It does not update any agent, bind a phone number, or touch the public Sam agent.
 *
 *   RETELL_API_KEY=... node scripts/create-demo-portal-agent.mjs
 */

const PUBLIC_SAM_AGENT_ID = "agent_7ebef79f8d802353cf5fbe5395"
const PUBLIC_SAM_NUMBER = "+18174820677"
const AGENT_NAME = "Demo Portal Agent"
const BASE = "https://api.retellai.com"
const DISCLOSURE = "Hi, this is Sam, an AI receptionist. This call is recorded."

const apiKey = process.env.RETELL_API_KEY?.trim()
if (!apiKey) {
  console.error("RETELL_API_KEY is missing. Nothing was created.")
  process.exit(1)
}

async function retell(path, init = {}) {
  const response = await fetch(`${BASE}${path}`, {
    method: init.method ?? "GET",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  })
  const text = await response.text()
  const data = text ? JSON.parse(text) : null
  if (!response.ok) {
    const detail = data?.message || data?.error_message || `Retell answered ${response.status}.`
    throw new Error(detail)
  }
  return data
}

function prompt() {
  return [
    "You are Sam, an AI receptionist for {{business_name}}.",
    "{{business_brief}}",
    "Rules you cannot break:",
    "You do not book appointments, quote prices, or send texts.",
    "You take the caller's request and tell them the owner will get the details.",
    "The opening line already said you are an AI and that the call is recorded. If they ask, say that again in plain words.",
    "If no business brief is present, say you are on a Mountline demo line and that no specific business is active.",
  ].join("\n")
}

async function listAgents() {
  const items = []
  let key = ""
  for (let page = 0; page < 20; page += 1) {
    const query = new URLSearchParams({ limit: "1000" })
    if (key) query.set("pagination_key", key)
    const data = await retell(`/v2/list-agents?${query}`, { method: "POST", body: {} })
    items.push(...(data.items ?? []))
    if (!data.has_more || !data.pagination_key) break
    key = data.pagination_key
  }
  return items
}

const existing = (await listAgents()).find((agent) => agent.agent_name === AGENT_NAME)
if (existing) {
  if (existing.agent_id === PUBLIC_SAM_AGENT_ID) {
    console.error("Refusing to use the public Sam agent. Nothing was changed.")
    process.exit(1)
  }
  const llmId = existing.response_engine?.llm_id ?? existing.llm_id ?? ""
  console.log(`Demo Portal Agent already exists.\nRETELL_DEMO_PORTAL_AGENT_ID=${existing.agent_id}`)
  if (llmId) console.log(`llm_id=${llmId}`)
  console.log("No agent was edited. No phone number was changed.")
  process.exit(0)
}

const llm = await retell("/create-retell-llm", {
  method: "POST",
  body: {
    general_prompt: prompt(),
    begin_message: `${DISCLOSURE} Thanks for calling. What can I help with?`,
    start_speaker: "agent",
    model_temperature: 0.4,
    general_tools: [{ type: "end_call", name: "end_call", description: "Hang up after the caller is done and you have said goodbye." }],
    default_dynamic_variables: {
      business_name: "Mountline",
      business_brief: "No specific business is active. Take a request and say the Mountline team will get the details.",
      greeting_tail: `${DISCLOSURE} Thanks for calling. What can I help with?`,
    },
  },
})

let agent
try {
  agent = await retell("/create-agent", {
    method: "POST",
    body: {
      agent_name: AGENT_NAME,
      response_engine: { type: "retell-llm", llm_id: llm.llm_id },
      voice_id: "11labs-Grace",
      language: "en-US",
      timezone: "America/Chicago",
      begin_message_delay_ms: 400,
      max_call_duration_ms: 180000,
    },
  })
} catch (error) {
  await retell(`/delete-retell-llm/${encodeURIComponent(llm.llm_id)}`, { method: "DELETE" }).catch(() => {})
  console.error(error instanceof Error ? error.message : "Couldn't create the agent.")
  process.exit(1)
}

if (agent.agent_id === PUBLIC_SAM_AGENT_ID) {
  console.error("Retell returned the public Sam agent id. Nothing else was changed. Do not use this id.")
  process.exit(1)
}

console.log("Created the Demo Portal Agent. Set these, then redeploy the preview.")
console.log(`RETELL_DEMO_PORTAL_AGENT_ID=${agent.agent_id}`)
console.log(`llm_id=${llm.llm_id}`)
console.log("RETELL_DEMO_PORTAL_NUMBER defaults to +18176326909. Leave DEMO_DIAL_IN_ENABLED unset until dial-in is approved.")
console.log(`This script did not edit ${PUBLIC_SAM_AGENT_ID} and did not bind ${PUBLIC_SAM_NUMBER}.`)
