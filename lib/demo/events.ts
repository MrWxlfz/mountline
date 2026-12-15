import { maskSpokenNumbers } from "./phones.ts"

export type DemoCallSnapshot = {
  retellCallId: string | null
  profileId: string | null
  sessionId: string | null
  demoCallId: string | null
  mode: "web" | "inbound"
  status: string
  callerLast4: string | null
  summary: string | null
  transcript: { role: string; text: string }[]
  extracted: { label: string; value: string }[]
  durationMs: number | null
  costCents: number | null
  disconnectionReason: string | null
  startedAt: string | null
  endedAt: string | null
}

export type DemoCallEvent = {
  event: "call_started" | "call_ended" | "call_analyzed"
  retellCallId: string
  profileId: string | null
  sessionId: string | null
  demoCallId: string | null
  mode: "web" | "inbound" | null
  callerLast4: string | null
  summary: string | null
  transcript: { role: string; text: string }[] | null
  extracted: { label: string; value: string }[] | null
  durationMs: number | null
  costCents: number | null
  disconnectionReason: string | null
  startedAt: string | null
  endedAt: string | null
}

const rank: Record<string, number> = { starting: 0, in_progress: 1, ended: 2, analyzed: 3, provider_error: 2 }

/** Same event applied twice leaves the snapshot unchanged. A later analysis can fill a missing summary. */
export function reduceDemoCall(existing: DemoCallSnapshot | null, event: DemoCallEvent): DemoCallSnapshot {
  const status = statusFor(event.event)
  const base: DemoCallSnapshot = existing ?? {
    retellCallId: event.retellCallId,
    profileId: event.profileId,
    sessionId: event.sessionId,
    demoCallId: event.demoCallId,
    mode: event.mode === "inbound" ? "inbound" : "web",
    status,
    callerLast4: event.callerLast4,
    summary: null,
    transcript: [],
    extracted: [],
    durationMs: null,
    costCents: null,
    disconnectionReason: null,
    startedAt: event.startedAt,
    endedAt: null,
  }
  const nextStatus = (rank[status] ?? 0) >= (rank[base.status] ?? 0) ? status : base.status
  return {
    ...base,
    profileId: base.profileId ?? event.profileId,
    sessionId: base.sessionId ?? event.sessionId,
    demoCallId: base.demoCallId ?? event.demoCallId,
    mode: event.mode === "inbound" || base.mode === "inbound" ? "inbound" : "web",
    status: nextStatus,
    callerLast4: base.callerLast4 ?? event.callerLast4,
    summary: base.summary ?? event.summary,
    transcript: base.transcript.length ? base.transcript : event.transcript ?? [],
    extracted: base.extracted.length ? base.extracted : event.extracted ?? [],
    durationMs: base.durationMs ?? event.durationMs,
    costCents: base.costCents ?? event.costCents,
    disconnectionReason: base.disconnectionReason ?? event.disconnectionReason,
    startedAt: base.startedAt ?? event.startedAt,
    endedAt: base.endedAt ?? event.endedAt,
  }
}

function statusFor(event: DemoCallEvent["event"]) {
  if (event === "call_started") return "in_progress"
  if (event === "call_analyzed") return "analyzed"
  return "ended"
}

export function parseRetellCallEvent(body: unknown): DemoCallEvent | { ignored: true } | null {
  if (!body || typeof body !== "object") return null
  const record = body as { event?: unknown; call?: unknown }
  if (record.event !== "call_started" && record.event !== "call_ended" && record.event !== "call_analyzed") {
    return { ignored: true }
  }
  if (!record.call || typeof record.call !== "object") return null
  const call = record.call as Record<string, unknown>
  const retellCallId = typeof call.call_id === "string" ? call.call_id : ""
  if (!/^[A-Za-z0-9_.:-]{1,200}$/.test(retellCallId)) return null
  const metadata = call.metadata && typeof call.metadata === "object" ? (call.metadata as Record<string, unknown>) : {}
  const analysis = call.call_analysis && typeof call.call_analysis === "object" ? (call.call_analysis as Record<string, unknown>) : {}
  const direction = call.direction === "inbound" ? "inbound" : call.direction === "web_call" || call.call_type === "web_call" ? "web" : null
  return {
    event: record.event,
    retellCallId,
    profileId: uuidOrNull(metadata.profile_id),
    sessionId: uuidOrNull(metadata.session_id),
    demoCallId: uuidOrNull(metadata.demo_call_id),
    mode: direction,
    callerLast4: last4Of(call.from_number) ?? last4Of(call.to_number),
    summary: textOrNull(analysis.call_summary) ?? textOrNull(call.call_summary),
    transcript: transcriptOf(call),
    extracted: extractedOf(analysis.custom_analysis_data),
    durationMs: numberOrNull(call.duration_ms),
    costCents: costCentsOf(call.call_cost),
    disconnectionReason: textOrNull(call.disconnection_reason),
    startedAt: millisToIso(call.start_timestamp),
    endedAt: millisToIso(call.end_timestamp),
  }
}

function uuidOrNull(value: unknown) {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value) ? value : null
}

function textOrNull(value: unknown) {
  if (typeof value !== "string") return null
  const cleaned = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim()
  return cleaned ? cleaned.slice(0, 4000) : null
}

function numberOrNull(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? Math.round(value) : null
}

function last4Of(value: unknown) {
  if (typeof value !== "string") return null
  const digits = value.replace(/\D/g, "")
  return digits.length >= 4 ? digits.slice(-4) : null
}

function millisToIso(value: unknown) {
  if (typeof value !== "number" || !Number.isFinite(value)) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

function costCentsOf(value: unknown) {
  if (!value || typeof value !== "object") return null
  const combined = (value as { combined_cost?: unknown }).combined_cost
  if (typeof combined !== "number" || !Number.isFinite(combined) || combined < 0) return null
  return Math.round(combined * 100)
}

function transcriptOf(call: Record<string, unknown>) {
  const object = call.transcript_object
  if (!Array.isArray(object)) return null
  const turns = object
    .map((turn) => {
      if (!turn || typeof turn !== "object") return null
      const role = (turn as { role?: unknown }).role === "agent" ? "agent" : "caller"
      const text = textOrNull((turn as { content?: unknown }).content)
      return text ? { role, text: maskSpokenNumbers(text).slice(0, 2000) } : null
    })
    .filter((turn): turn is { role: string; text: string } => Boolean(turn))
    .slice(0, 80)
  return turns.length ? turns : null
}

function extractedOf(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null
  const rows = Object.entries(value as Record<string, unknown>)
    .map(([key, item]) => {
      const label = key.replace(/_/g, " ").slice(0, 80)
      const text = textOrNull(typeof item === "string" ? item : typeof item === "number" || typeof item === "boolean" ? String(item) : null)
      return text ? { label, value: text } : null
    })
    .filter((row): row is { label: string; value: string } => Boolean(row))
    .slice(0, 24)
  return rows.length ? rows : null
}
