import "server-only"
import { maskLast4 } from "@/lib/demo/phones"
import { formatDuration } from "@/lib/demo/owner-copy"
import { customerStorage } from "@/lib/console/customers"
import type { CallRow, WorkspaceView, ReceptionistPresence } from "@/lib/workspaces/model"
import type { Settings } from "./runtime"

type RecordRow = {
  id: string
  started_at: string
  duration_ms: number | null
  callback_evidence?: { number?: string; name?: string }
  caller_last4: string | null
  outcome: string | null
  summary: string | null
  callback_state: string
  transcript: CallRow["transcript"]
}
export type Snapshot = {
  version: number
  name: string
  kind: "trial" | "production"
  zone: string
  end: string
  remaining: number | null
  paused: boolean
  verified: boolean
  waiting: number
  alerts: boolean
  email: string | null
  pending: boolean
  settings: Settings
  draft: Settings
  latest: string | null
  rows: RecordRow[] | null
}
export function presence(s: Snapshot): ReceptionistPresence {
  const exhausted = s.remaining !== null && s.remaining < 60
  const label = s.paused
    ? "Paused"
    : !s.verified
      ? "Verification needed"
      : exhausted
        ? "Trial limit reached"
        : "Ready for calls"
  return {
    state: s.paused ? "paused" : exhausted || !s.verified ? "off" : "answering",
    scope: "line",
    label,
    detail: s.kind === "trial" ? Math.floor((s.remaining ?? 0) / 60) + " trial minutes available" : label,
  }
}
export function workspace(s: Snapshot, slug: string, pending?: Snapshot): WorkspaceView {
  const local = customerStorage() !== "production"
  function call(row: RecordRow): CallRow {
    const at = new Date(row.started_at),
      number = row.callback_evidence?.number
    const dial = number && !local && /^\+1[2-9]\d{2}(?!555)[2-9]\d{6}$/.test(number) ? number : null
    return {
      id: row.id,
      simulated: false,
      caller: row.callback_evidence?.name || maskLast4(row.caller_last4),
      reason: row.summary || "Incoming call",
      summary: row.summary || "",
      at: at.toLocaleString("en-US", { timeZone: s.zone }),
      day: at.toLocaleDateString("en-US", { timeZone: s.zone, month: "short", day: "numeric" }),
      time: at.toLocaleTimeString("en-US", { timeZone: s.zone, hour: "numeric", minute: "2-digit" }),
      outcome: row.outcome?.replaceAll("_", " ") || "No outcome",
      kind: row.callback_state === "none" ? "answered" : "message",
      callbackDisplay: dial || maskLast4(row.caller_last4),
      callbackTel: dial ? "tel:" + dial : null,
      fictional: local,
      duration: formatDuration(row.duration_ms),
      transcript: row.transcript,
      address: "",
      bestTime: "",
      needsCallback: row.callback_state !== "none",
      inProgress: false,
    }
  }
  const rows = (s.rows ?? []).slice(0, 25),
    calls = rows.map(call)
  const callbacks = (pending?.rows ?? rows.filter((r) => r.callback_state === "pending")).slice(0, 25).map(call)
  if (pending) for (const c of callbacks) if (!calls.some((x) => x.id === c.id)) calls.push(c)
  return {
    access: s.kind === "trial" ? { kind: "trial", ends: s.end } : { kind: "production" },
    base: "/w/" + slug,
    slug,
    shop: s.name,
    owner: "",
    city: local ? "Isolated staging" : "",
    greeting: "Welcome back",
    waiting: s.waiting,
    latest: s.latest ?? undefined,
    paused: s.paused,
    presence: presence(s),
    calls,
    callbacks,
    live: null,
    recent: calls.slice(0, 5),
    examples: [],
    callsError: false,
    doneIds: rows.filter((r) => r.callback_state === "done").map((r) => r.id),
  }
}
