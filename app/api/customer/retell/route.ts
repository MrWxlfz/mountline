import { z } from "zod"
import { authorizeRetellWebhook } from "@/lib/demo/webhook"
import { approvedNumber, inbound, providerKey } from "@/lib/customer/provider"
import { rpc } from "@/lib/customer/runtime"
import { deliver } from "@/lib/customer/mail"
import { customerStorage } from "@/lib/console/customers"

const reject = () => Response.json({ call_inbound: { reject: true } })
const phone = z.string().regex(/^\+[1-9]\d{7,14}$/)
const admission = z.object({
  call_id: z.string().min(1).max(200),
  to_number: phone,
  agent_id: z.string().nullish(),
})
const event = admission.extend({
  agent_id: z.string(),
  direction: z.literal("inbound"),
  call_type: z.literal("phone_call"),
  start_timestamp: z.number().int().positive(),
  end_timestamp: z.number().int().positive(),
  duration_ms: z.number().int().nonnegative().optional(),
  from_number: z.string().nullish(),
  disconnection_reason: z.string().max(120).nullish(),
  transcript_object: z.array(z.object({ role: z.string(), content: z.string().optional() })).nullish(),
  call_analysis: z
    .object({
      call_summary: z.string().nullish(),
      custom_analysis_data: z.record(z.string(), z.unknown()).nullish(),
    })
    .nullish(),
})

export async function POST(req: Request) {
  const key = providerKey()
  if (!key) return new Response(null, { status: 503 })
  const body = await req.text()
  if (body.length > 2000000) return new Response(null, { status: 413 })
  const auth = authorizeRetellWebhook(body, key, req.headers.get("x-retell-signature"))
  if (!auth.ok) return new Response(null, { status: auth.status })
  const data = auth.body as Record<string, unknown> | null
  if (data?.event === "call_inbound") {
    try {
      const c = admission.parse(data.call_inbound)
      const approved = approvedNumber(c.to_number)
      if (!approved || (c.agent_id && approved.agent !== c.agent_id)) return reject()
      const row = await rpc("customer_event", {
        op: "admit",
        args: { vendor: c.call_id, phone: c.to_number, ...approved },
      })
      return row ? Response.json({ call_inbound: inbound(row, c.to_number) }) : reject()
    } catch {
      return reject()
    }
  }
  if (data?.event !== "call_ended" && data?.event !== "call_analyzed") return new Response(null, { status: 204 })
  const parsed = event.safeParse(data.call)
  if (!parsed.success) return new Response(null, { status: 400 })
  const c = parsed.data,
    analyzed = data.event === "call_analyzed"
  const facts = c.call_analysis?.custom_analysis_data
  const callback = analyzed && facts?.callback_requested === true
  const number = phone.safeParse(facts?.callback_number)
  const args = {
    vendor: c.call_id,
    agent: c.agent_id,
    phone: c.to_number,
    start: new Date(c.start_timestamp).toISOString(),
    end: new Date(c.end_timestamp).toISOString(),
    duration: c.duration_ms ?? c.end_timestamp - c.start_timestamp,
    last4: c.from_number?.replace(/\D/g, "").slice(-4) || null,
    outcome: c.disconnection_reason ?? "ended",
    summary: c.call_analysis?.call_summary?.slice(0, 6000),
    callback: callback
      ? {
          requested: true,
          number: number.success && customerStorage() === "production" ? number.data : null,
          name: typeof facts.caller_name === "string" ? facts.caller_name.slice(0, 90) : null,
        }
      : undefined,
    transcript: (c.transcript_object ?? [])
      .filter((t) => t.content && ["agent", "user"].includes(t.role))
      .map((t) => ({ role: t.role === "agent" ? "agent" : "caller", text: t.content })),
  }
  try {
    const result = await rpc("customer_event", { op: analyzed ? "analyzed" : "ended", args })
    if (!result) return new Response(null, { status: 403 })
    if (result.alert) await deliver(result.alert)
    return new Response(null, { status: 204 })
  } catch {
    return new Response(null, { status: 503 })
  }
}
