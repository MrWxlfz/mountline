import { AI_RECORDING_DISCLOSURE } from "./disclosure.ts"
import type { DemoProfile, Urgency } from "./schema.ts"

export const callKinds = ["answered", "message", "transferred"] as const
export type CallKind = (typeof callKinds)[number]

export const kindLabels: Record<CallKind, string> = {
  answered: "Answered a question",
  message: "Took a message",
  transferred: "Transferred",
}

export type OwnerCall = {
  id: string
  source: "sample" | "live" | "line"
  at: string
  caller: string
  issue: string
  urgency: Urgency
  outcome: string
  kind: CallKind
  afterHours: boolean
  missedSaved: boolean
  callbackLast4: string | null
  durationMs: number | null
  summary: string
  transcript: { role: "agent" | "caller"; text: string }[]
  extracted: { label: string; value: string }[]
}

/** Oldest first. The feed reverses this so the newest sample sits under any live call. */
const sampleSlots = [
  { daysAgo: 6, hour: 11, minute: 40, deskBusy: false },
  { daysAgo: 4, hour: 19, minute: 5, deskBusy: false },
  { daysAgo: 3, hour: 14, minute: 26, deskBusy: false },
  { daysAgo: 1, hour: 10, minute: 24, deskBusy: true },
  { daysAgo: 1, hour: 18, minute: 48, deskBusy: false },
  { daysAgo: 0, hour: 9, minute: 12, deskBusy: false },
] as const

const tradeCallers: Record<string, DemoProfile["sampleCallers"]> = {
  dental: [
    { name: "James Whitaker", issue: "New patient cleaning", urgency: "routine", outcome: "Request sent to the office" },
    { name: "Priya Shah", issue: "Swollen gum since yesterday", urgency: "urgent", outcome: "Request sent to the office" },
    { name: "Owen Blake", issue: "Asked which insurance carriers to mention", urgency: "routine", outcome: "Details sent to the office" },
    { name: "Nora Ellison", issue: "A crown came loose at dinner", urgency: "soon", outcome: "Request sent to the office" },
    { name: "Chris Dalton", issue: "Cold sensitivity on a back tooth", urgency: "routine", outcome: "Request sent to the office" },
    { name: "Maya Chen", issue: "A first visit for her son", urgency: "soon", outcome: "Request sent to the office" },
  ],
  auto_repair: [
    { name: "Marcus Hale", issue: "Brakes grinding on the highway", urgency: "urgent", outcome: "Request sent to the shop" },
    { name: "Dana Okonkwo", issue: "Oil change before a trip", urgency: "routine", outcome: "Request sent to the shop" },
    { name: "Luis Romero", issue: "Check engine light came on", urgency: "soon", outcome: "Request sent to the shop" },
    { name: "Helen Cho", issue: "A/C is blowing warm", urgency: "soon", outcome: "Details sent to the shop" },
    { name: "Ruth Alvarez", issue: "Needs a state inspection before the tags expire", urgency: "routine", outcome: "Request sent to the shop" },
    { name: "Ben Carter", issue: "The car pulls to the right", urgency: "soon", outcome: "Request sent to the shop" },
  ],
  hair_salon: [
    { name: "Alicia Nguyen", issue: "A trim before a wedding", urgency: "soon", outcome: "Request sent to the salon" },
    { name: "Jonah Ellis", issue: "Asked what to do about a dry scalp", urgency: "routine", outcome: "Details sent to the salon" },
    { name: "Renee Park", issue: "Wanted a color appointment", urgency: "routine", outcome: "Request sent to the salon" },
    { name: "Chris Dalton", issue: "A bang trim on her lunch break", urgency: "soon", outcome: "Request sent to the salon" },
    { name: "Maya Chen", issue: "Asked if they take walk-ins on Saturday", urgency: "routine", outcome: "Details sent to the salon" },
    { name: "Owen Blake", issue: "Needed a blowout before an event tonight", urgency: "urgent", outcome: "Request sent to the salon" },
  ],
  barbershop: [
    { name: "Andre Brooks", issue: "A fade before the weekend", urgency: "routine", outcome: "Request sent to the shop" },
    { name: "Luis Romero", issue: "Asked if they still do beard trims", urgency: "routine", outcome: "Details sent to the shop" },
    { name: "Marcus Hale", issue: "Wanted the same cut as last time", urgency: "soon", outcome: "Request sent to the shop" },
    { name: "Owen Blake", issue: "A neckline cleanup on the way to work", urgency: "soon", outcome: "Request sent to the shop" },
    { name: "Chris Dalton", issue: "Asked what time Saturday opens", urgency: "routine", outcome: "Details sent to the shop" },
    { name: "Ben Carter", issue: "Needed a cut before a photo tomorrow", urgency: "urgent", outcome: "Request sent to the shop" },
  ],
  hvac: [
    { name: "Helen Cho", issue: "The upstairs isn't cooling", urgency: "soon", outcome: "Request sent to the owner" },
    { name: "Ruth Alvarez", issue: "No heat this morning", urgency: "urgent", outcome: "Request sent to the owner" },
    { name: "Marcus Hale", issue: "Asked about a seasonal checkup", urgency: "routine", outcome: "Details sent to the owner" },
    { name: "Dana Okonkwo", issue: "A thermostat that keeps blanking", urgency: "soon", outcome: "Request sent to the owner" },
    { name: "Luis Romero", issue: "Water under the air handler", urgency: "urgent", outcome: "Request sent to the owner" },
    { name: "Priya Shah", issue: "Asked which days someone is in Keller", urgency: "routine", outcome: "Details sent to the owner" },
  ],
  restaurant: [
    { name: "Nora Ellison", issue: "Asked if the patio is open tonight", urgency: "routine", outcome: "Details sent to the restaurant" },
    { name: "James Whitaker", issue: "A question about gluten-free plates", urgency: "routine", outcome: "Details sent to the restaurant" },
    { name: "Maya Chen", issue: "Wanted to know tonight's hours", urgency: "soon", outcome: "Request sent to the restaurant" },
    { name: "Owen Blake", issue: "Asked about a private room for a birthday", urgency: "soon", outcome: "Request sent to the restaurant" },
    { name: "Priya Shah", issue: "Left a note about a lost jacket", urgency: "routine", outcome: "Request sent to the restaurant" },
    { name: "Chris Dalton", issue: "Asked whether they can seat six at 7", urgency: "soon", outcome: "Request sent to the restaurant" },
  ],
  veterinary: [
    { name: "Elena Vasquez", issue: "Her dog has been limping since yesterday", urgency: "soon", outcome: "Request sent to the clinic" },
    { name: "Marcus Hale", issue: "Asked which vaccines to mention for a puppy", urgency: "routine", outcome: "Details sent to the clinic" },
    { name: "Priya Shah", issue: "A cat that hasn't eaten today", urgency: "urgent", outcome: "Request sent to the clinic" },
    { name: "Owen Blake", issue: "Needed a refill request passed to the clinic", urgency: "soon", outcome: "Request sent to the clinic" },
    { name: "Nora Ellison", issue: "Asked about boarding next month", urgency: "routine", outcome: "Details sent to the clinic" },
    { name: "Chris Dalton", issue: "A nail trim for an older dog", urgency: "routine", outcome: "Request sent to the clinic" },
  ],
}

const generalCallers: DemoProfile["sampleCallers"] = [
  { name: "Marcus Hale", issue: "Needed a call back about a job", urgency: "soon", outcome: "Request sent to the owner" },
  { name: "Priya Shah", issue: "Asked what to do next", urgency: "routine", outcome: "Details sent to the owner" },
  { name: "Owen Blake", issue: "Wanted to know if they could come by tomorrow", urgency: "routine", outcome: "Request sent to the owner" },
  { name: "Nora Ellison", issue: "Something broke over the weekend", urgency: "urgent", outcome: "Request sent to the owner" },
  { name: "Chris Dalton", issue: "Asked about a service they saw online", urgency: "routine", outcome: "Request sent to the owner" },
  { name: "Maya Chen", issue: "Needed someone this week", urgency: "soon", outcome: "Request sent to the owner" },
]

/** One call per person. Five or six names, never the same caller twice. */
export function sampleCalls(profile: DemoProfile, profileId: string, now = new Date()): OwnerCall[] {
  const callers = distinctCallers(profile)
  const today = zoneParts(now, profile.timezone)
  return callers.map((caller, index) => {
    const slot = sampleSlots[Math.min(index, sampleSlots.length - 1)]!
    const date = addCalendarDays(today.year, today.month, today.day, -slot.daysAgo)
    const at = zonedInstant(profile.timezone, date.year, date.month, date.day, slot.hour, slot.minute)
    const afterHours = closedAt(at, profile)
    const kind = callKindAt(index)
    const outcome = kindLabels[kind]
    const last = String(2400 + index * 173).slice(-4)
    const durationMs = [154_000, 86_000, 203_000, 121_000, 97_000, 176_000][index] ?? 120_000
    return {
      id: `sample-${profileId}-${index}`,
      source: "sample" as const,
      at: at.toISOString(),
      caller: caller.name,
      issue: caller.issue,
      urgency: caller.urgency,
      outcome,
      kind,
      afterHours,
      missedSaved: afterHours || slot.deskBusy,
      callbackLast4: last,
      durationMs,
      summary: `${caller.name} called about ${lowerFirst(caller.issue)}. ${summaryFor(kind)}`,
      transcript: transcriptFor(profile, caller.name, caller.issue, spokenOutcome(kind)),
      extracted: [
        { label: "Caller", value: caller.name },
        { label: "Request", value: caller.issue },
        { label: "Urgency", value: caller.urgency },
      ],
    }
  })
}

export function formatCallTime(at: string, now: Date, timeZone: string) {
  const date = new Date(at)
  const when = zoneParts(date, timeZone)
  const today = zoneParts(now, timeZone)
  const yesterday = addCalendarDays(today.year, today.month, today.day, -1)
  const time = new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", minute: "2-digit" }).format(date)
  if (when.key === today.key) return `Today ${time}`
  if (when.key === calendarKey(yesterday)) return `Yesterday ${time}`
  const day = new Intl.DateTimeFormat("en-US", { timeZone, month: "short", day: "numeric" }).format(date)
  return `${day}, ${time}`
}

export function ownerMetrics(calls: readonly OwnerCall[]) {
  return {
    answered: calls.length,
    missedSaved: calls.filter((call) => call.missedSaved).length,
    requests: calls.length,
  }
}

export type WeekBar = { key: string; label: string; count: number; today: boolean }

export function weekBars(calls: readonly { at: string }[], now: Date, timeZone: string): WeekBar[] {
  const today = zoneParts(now, timeZone)
  const bars: WeekBar[] = []
  for (let ago = 6; ago >= 0; ago -= 1) {
    const date = addCalendarDays(today.year, today.month, today.day, -ago)
    const key = calendarKey(date)
    const count = calls.filter((call) => zoneParts(new Date(call.at), timeZone).key === key).length
    const label = new Intl.DateTimeFormat("en-US", { timeZone, weekday: "short" }).format(
      zonedInstant(timeZone, date.year, date.month, date.day, 12, 0),
    )
    bars.push({ key, label, count, today: ago === 0 })
  }
  return bars
}

export function todayGlance(calls: readonly OwnerCall[], now: Date, timeZone: string) {
  const today = callsOnDay(calls, now, timeZone)
  const durations = today.map((call) => call.durationMs).filter((value): value is number => typeof value === "number" && value > 0)
  return {
    answered: today.length,
    missedSaved: today.filter((call) => call.missedSaved).length,
    afterHours: today.filter((call) => call.afterHours).length,
    averageMs: durations.length ? Math.round(durations.reduce((sum, value) => sum + value, 0) / durations.length) : null,
  }
}

export type OwnerLead = {
  id: string
  caller: string
  detail: string
  at: string
  kind: "message" | "transferred"
}

export function leadsFromCalls(calls: readonly OwnerCall[]): OwnerLead[] {
  return calls
    .filter((call): call is OwnerCall & { kind: "message" | "transferred" } => call.source !== "live" && (call.kind === "message" || call.kind === "transferred"))
    .map((call) => ({ id: call.id, caller: call.caller, detail: call.issue, at: call.at, kind: call.kind }))
}

export function callsOnDay(calls: readonly OwnerCall[], now: Date, timeZone = "UTC") {
  const day = zoneParts(now, timeZone).key
  return calls.filter((call) => zoneParts(new Date(call.at), timeZone).key === day)
}

export function liveCallFromRecord(call: {
  id: string
  startedAt: string | null
  callerLast4: string | null
  summary: string | null
  durationMs?: number | null
  status?: string
  transcript: { role: string; text: string }[]
  extracted: { label: string; value: string }[]
}): OwnerCall {
  const field = (match: RegExp) => call.extracted.find(item => match.test(item.label.trim().replaceAll("_", " ")))?.value.trim()
  const caller = field(/^(caller( name)?|name)$/i) || (call.callerLast4 ? `Caller ···${call.callerLast4}` : "Caller")
  const issue = field(/^(reason( for calling)?|request|issue|service request|caller request)$/i) || call.summary || "Call to Sam"
  const urgency = field(/^urgency$/i)
  const ended = call.status === "ended" || call.status === "analyzed"
  const outcome = field(/^(call )?outcome$/i)?.replaceAll("_", " ").toLowerCase()
  const requested = field(/^call ?back (requested|needed|required)$/i)
  const explicit = /^(true|yes)$/i.test(requested ?? "") || outcome === "callback requested"
  // Preserve legacy follow-up behavior for older records without structured analysis.
  const resolved = !explicit && (/^(false|no)$/i.test(requested ?? "") ||
    /^(question answered|no outcome|booked|rescheduled|cancelled|urgent referred)$/.test(outcome ?? ""))
  const result = outcome ? outcome.charAt(0).toUpperCase() + outcome.slice(1) : explicit ? "Callback requested" : "Call ended"
  return {
    id: call.id,
    source: ended ? "line" : "live",
    at: call.startedAt || new Date(0).toISOString(),
    caller,
    issue,
    urgency: urgency === "urgent" || urgency === "soon" || urgency === "routine" ? urgency : "routine",
    outcome: ended ? result : "In progress",
    kind: resolved ? "answered" : outcome === "transferred" ? "transferred" : "message",
    afterHours: false,
    missedSaved: true,
    callbackLast4: call.callerLast4,
    durationMs: call.durationMs ?? null,
    summary: call.summary ?? "",
    transcript: call.transcript
      .filter((turn) => turn.text)
      .map((turn) => ({ role: turn.role === "agent" ? "agent" as const : "caller" as const, text: turn.text })),
    extracted: call.extracted,
  }
}

export function ownerFeed(input: { profile: DemoProfile; profileId: string; live: Parameters<typeof liveCallFromRecord>[0][]; now: Date; liveOnly: boolean }) {
  const live = input.live.map(liveCallFromRecord).sort((a, b) => b.at.localeCompare(a.at))
  if (input.liveOnly) return live
  const sample = sampleCalls(input.profile, input.profileId, input.now).slice().reverse()
  return [...live, ...sample]
}

const kindCycle: CallKind[] = ["answered", "message", "answered", "message", "transferred", "message"]

function callKindAt(index: number): CallKind {
  return kindCycle[index] ?? "message"
}

function spokenOutcome(kind: CallKind) {
  if (kind === "answered") return "I can answer that, and the office has the rest"
  if (kind === "transferred") return "I'll have someone from the desk call you back"
  return "I've got the message for a callback"
}

function summaryFor(kind: CallKind) {
  if (kind === "answered") return "Sam answered the question."
  if (kind === "transferred") return "Sam took the request for someone at the desk to call back."
  return "Sam took a message."
}

function lowerFirst(value: string) {
  return value ? value.charAt(0).toLowerCase() + value.slice(1) : value
}

function transcriptFor(profile: DemoProfile, caller: string, issue: string, outcome: string) {
  const name = profile.spokenName || profile.businessName
  return [
    { role: "agent" as const, text: profile.greeting },
    { role: "caller" as const, text: `Hi, this is ${caller}. ${issue}.` },
    { role: "agent" as const, text: `Got it. I'll make sure ${name} gets the details. What's the best number to reach you?` },
    { role: "caller" as const, text: "The number I'm calling from is fine." },
    { role: "agent" as const, text: `${outcome}. Anything else I should pass along?` },
    { role: "caller" as const, text: "That's everything, thanks." },
    { role: "agent" as const, text: "Thanks for calling. Take care." },
  ]
}

function distinctCallers(profile: DemoProfile) {
  const pool = [...profile.sampleCallers, ...(tradeCallers[profile.industry] ?? generalCallers)]
  const seen = new Set<string>()
  const callers: DemoProfile["sampleCallers"] = []
  for (const caller of pool) {
    const key = caller.name.trim().toLowerCase()
    if (!key || seen.has(key)) continue
    seen.add(key)
    callers.push(caller)
    if (callers.length === 6) break
  }
  return callers.length >= 5 ? callers : callers.concat(generalCallers.filter((caller) => !seen.has(caller.name.trim().toLowerCase()))).slice(0, 6)
}

const weekdays: Record<string, DemoProfile["hours"][number]["day"]> = {
  Mon: "mon",
  Tue: "tue",
  Wed: "wed",
  Thu: "thu",
  Fri: "fri",
  Sat: "sat",
  Sun: "sun",
}

function closedAt(date: Date, profile: DemoProfile) {
  const when = zoneParts(date, profile.timezone)
  const day = weekdays[when.weekday]
  const hours = profile.hours.find((item) => item.day === day)
  if (!hours || hours.closed) return true
  const clock = `${String(when.hour).padStart(2, "0")}:${String(when.minute).padStart(2, "0")}`
  return clock < hours.open || clock >= hours.close
}

function zoneParts(date: Date, timeZone: string) {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      weekday: "short",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(date)
    const get = (type: string) => parts.find((part) => part.type === type)?.value ?? ""
    const year = Number(get("year"))
    const month = Number(get("month"))
    const day = Number(get("day"))
    return { year, month, day, hour: Number(get("hour")), minute: Number(get("minute")), weekday: get("weekday"), key: calendarKey({ year, month, day }) }
  } catch {
    return {
      year: date.getUTCFullYear(),
      month: date.getUTCMonth() + 1,
      day: date.getUTCDate(),
      hour: date.getUTCHours(),
      minute: date.getUTCMinutes(),
      weekday: "Mon",
      key: date.toISOString().slice(0, 10),
    }
  }
}

function calendarKey(date: { year: number; month: number; day: number }) {
  return `${date.year}-${String(date.month).padStart(2, "0")}-${String(date.day).padStart(2, "0")}`
}

function addCalendarDays(year: number, month: number, day: number, delta: number) {
  const utc = new Date(Date.UTC(year, month - 1, day + delta))
  return { year: utc.getUTCFullYear(), month: utc.getUTCMonth() + 1, day: utc.getUTCDate() }
}

function zonedInstant(timeZone: string, year: number, month: number, day: number, hour: number, minute: number) {
  let utc = Date.UTC(year, month - 1, day, hour, minute)
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const seen = zoneParts(new Date(utc), timeZone)
    const seenAsUtc = Date.UTC(seen.year, seen.month - 1, seen.day, seen.hour, seen.minute)
    const next = Date.UTC(year, month - 1, day, hour, minute) - (seenAsUtc - utc)
    if (next === utc) break
    utc = next
  }
  return new Date(utc)
}

export const disclosureLine = AI_RECORDING_DISCLOSURE
