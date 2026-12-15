import { AI_RECORDING_DISCLOSURE } from "./disclosure.ts"
import type { DemoProfile, Urgency } from "./schema.ts"

export type OwnerCall = {
  id: string
  source: "sample" | "live"
  at: string
  caller: string
  issue: string
  urgency: Urgency
  outcome: string
  afterHours: boolean
  missedSaved: boolean
  callbackLast4: string | null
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
}

const generalCallers: DemoProfile["sampleCallers"] = [
  { name: "Marcus Hale", issue: "Needed a call back about a quote", urgency: "soon", outcome: "Request sent to the owner" },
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
    const outcome = honestOutcome(caller.outcome)
    const last = String(2400 + index * 173).slice(-4)
    return {
      id: `sample-${profileId}-${index}`,
      source: "sample" as const,
      at: at.toISOString(),
      caller: caller.name,
      issue: caller.issue,
      urgency: caller.urgency,
      outcome,
      afterHours,
      missedSaved: afterHours || slot.deskBusy,
      callbackLast4: last,
      summary: `${caller.name} called about ${caller.issue.charAt(0).toLowerCase()}${caller.issue.slice(1)}. Sam took the request. ${outcome}.`,
      transcript: transcriptFor(profile, caller.name, caller.issue, outcome),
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

export function callsOnDay(calls: readonly OwnerCall[], now: Date, timeZone = "UTC") {
  const day = zoneParts(now, timeZone).key
  return calls.filter((call) => zoneParts(new Date(call.at), timeZone).key === day)
}

export function liveCallFromRecord(call: {
  id: string
  startedAt: string | null
  callerLast4: string | null
  summary: string | null
  transcript: { role: string; text: string }[]
  extracted: { label: string; value: string }[]
}): OwnerCall {
  const caller = call.extracted.find((item) => /caller/i.test(item.label))?.value || (call.callerLast4 ? `Caller ···${call.callerLast4}` : "Caller")
  const issue = call.extracted.find((item) => /request|issue/i.test(item.label))?.value || "A request for the owner"
  const urgency = call.extracted.find((item) => /urgency/i.test(item.label))?.value
  return {
    id: call.id,
    source: "live",
    at: call.startedAt || new Date(0).toISOString(),
    caller,
    issue,
    urgency: urgency === "urgent" || urgency === "soon" || urgency === "routine" ? urgency : "routine",
    outcome: "Request sent to the owner",
    afterHours: false,
    missedSaved: true,
    callbackLast4: call.callerLast4,
    summary: call.summary || `${caller} called. Sam took the request and sent the details to the owner.`,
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

function honestOutcome(outcome: string) {
  if (/\bbooked\b|\btexted\b|sent a text|\$\s?\d/i.test(outcome)) return "Request sent to the owner"
  return outcome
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
