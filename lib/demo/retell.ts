import "server-only"
import { isolatedRuntime } from "../auth/isolation"
import { demoFixtureEnabled } from "./fixture-mode"

import { RetellError, retellApi } from "@/lib/receptionist/retell"
import { PUBLIC_SAM_AGENT_ID } from "./phones.ts"

export type DemoRetellConfig =
  | { ready: false; reason: "not_configured" | "public_agent" }
  | { ready: true; agentId: string }

export function demoRetellConfig(): DemoRetellConfig {
  if (isolatedRuntime() || demoFixtureEnabled()) return { ready: false, reason: "not_configured" }
  const apiKey = process.env.RETELL_API_KEY?.trim()
  const agentId = process.env.RETELL_DEMO_PORTAL_AGENT_ID?.trim()
  if (!apiKey || !agentId) return { ready: false, reason: "not_configured" }
  if (agentId === PUBLIC_SAM_AGENT_ID) return { ready: false, reason: "public_agent" }
  return { ready: true, agentId }
}

type IceServer = { urls: string | string[]; username?: string; credential?: string }

export type WebCallTicket = {
  callId: string
  accessToken: string
  transport: "gateway" | "livekit" | null
  iceServers: IceServer[]
  expiresAt: number | null
}

export async function createDemoWebCall(body: unknown): Promise<WebCallTicket> {
  const data = await retellApi<{
    call_id?: string
    access_token?: string
    transport?: string
    ice_servers?: IceServer[]
    expires_at?: number
  }>("/v3/create-web-call", { method: "POST", body })
  if (!data?.call_id || !data.access_token) throw new RetellError("Retell didn't return a call.")
  return {
    callId: data.call_id,
    accessToken: data.access_token,
    transport: data.transport === "gateway" || data.transport === "livekit" ? data.transport : null,
    iceServers: Array.isArray(data.ice_servers) ? data.ice_servers : [],
    expiresAt: typeof data.expires_at === "number" ? data.expires_at : null,
  }
}

export async function stopDemoWebCall(callId: string) {
  if (isolatedRuntime() || demoFixtureEnabled()) return
  if (!/^[A-Za-z0-9_.:-]{1,200}$/.test(callId)) return
  try {
    await retellApi(`/v2/stop-call/${encodeURIComponent(callId)}`, { method: "POST" })
  } catch (error) {
    const status = error instanceof RetellError ? error.status : null
    if (status !== 400 && status !== 404 && status !== 422) throw error
  }
}
