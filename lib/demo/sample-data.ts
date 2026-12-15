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

const fallbackCallers: DemoProfile["sampleCallers"] = [
  { name: "Elena Vasquez", issue: "A question about services", urgency: "routine", outcome: "Request sent to the owner" },
  { name: "Marcus Hale", issue: "Needed someone to call them back", urgency: "soon", outcome: "Request sent to the owner" },
  { name: "Priya Shah", issue: "Asked what to do next", urgency: "routine", outcome: "Details sent to the owner" },
]

/** About two weeks of invented calls. The same profile and day always produce the same list. */
export function sampleCalls(profile: DemoProfile, profileId: string, now = new Date()): OwnerCall[] {
  const callers = profile.sampleCallers.length ? profile.sampleCallers : fallbackCallers
  const rand = mulberry32(hashString(profileId))
  const start = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  const calls: OwnerCall[] = []
  for (let ago = 13; ago >= 0; ago -= 1) {
    const caller = callers[Math.floor(rand() * callers.length)]
    const minute = 5 + Math.floor(rand() * 50)
    const afterHours = rand() < 0.22
    const hourUtc = afterHours ? 1 : 15 + Math.floor(rand() * 6)
    const at = new Date(start - ago * 86_400_000 + hourUtc * 3_600_000 + minute * 60_000)
    const zoneHour = hourInZone(at, profile.timezone)
    const closed = zoneHour < 8 || zoneHour >= 17
    const missedSaved = closed || rand() < 0.35
    const outcome = honestOutcome(caller.outcome)
    const last = String(1000 + Math.floor(rand() * 9000))
    calls.push({
      id: `sample-${profileId}-${ago}`,
      source: "sample",
      at: at.toISOString(),
      caller: caller.name,
      issue: caller.issue,
      urgency: caller.urgency,
      outcome,
      afterHours: closed,
      missedSaved,
      callbackLast4: last,
      summary: `${caller.name} called about ${caller.issue.charAt(0).toLowerCase()}${caller.issue.slice(1)}. Sam took the request. ${outcome}.`,
      transcript: transcriptFor(profile, caller.name, caller.issue, outcome),
      extracted: [
        { label: "Caller", value: caller.name },
        { label: "Request", value: caller.issue },
        { label: "Urgency", value: caller.urgency },
      ],
    })
  }
  return calls
}

export function ownerMetrics(calls: readonly OwnerCall[]) {
  return {
    answered: calls.length,
    missedSaved: calls.filter((call) => call.missedSaved).length,
    requests: calls.length,
  }
}

export function callsOnDay(calls: readonly OwnerCall[], now: Date) {
  const day = now.toISOString().slice(0, 10)
  return calls.filter((call) => call.at.slice(0, 10) === day)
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

function hourInZone(date: Date, timeZone: string) {
  try {
    const hour = new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", hourCycle: "h23" }).formatToParts(date).find((part) => part.type === "hour")?.value
    return Number(hour ?? "12")
  } catch {
    return date.getUTCHours()
  }
}

function hashString(value: string) {
  let hash = 2166136261
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function mulberry32(seed: number) {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let next = Math.imul(state ^ (state >>> 15), 1 | state)
    next = (next + Math.imul(next ^ (next >>> 7), 61 | next)) ^ next
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296
  }
}

export const disclosureLine = AI_RECORDING_DISCLOSURE
