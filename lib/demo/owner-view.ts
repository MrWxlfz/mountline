import "server-only"

import { dialableTel, presentCallback } from "./callback-display.ts"
import { demoFixtureEnabled } from "./fixture-mode.ts"
import { hoursRows } from "./hours.ts"
import { formatDuration, activeCall, daysRemaining, minutesUsed } from "./owner-copy.ts"
import { hoursPhrase, receptionistPresence, type Presence } from "./receptionist-status.ts"
import { kindLabels, leadsFromCalls, liveCallFromRecord, sampleCalls, type OwnerCall } from "./sample-data.ts"
import { demoVoices } from "./schema.ts"
import type { DemoProfileRecord } from "./fixture.ts"
import { activeDialIn, listLineSessions, listProfileCalls, listSupportMessages, type OwnerAccessRecord } from "./store.ts"
import { personalities } from "../receptionist/studio/personalities.ts"
import type { OwnerSettingsPatch } from "./owner-settings.ts"

export type CallRow = {
  id: string
  simulated: boolean
  caller: string
  reason: string
  at: string
  day: string
  time: string
  outcome: string
  kind: OwnerCall["kind"]
  callbackDisplay: string
  callbackTel: string | null
  fictional: boolean
  duration: string
  summary: string
  transcript: { role: "agent" | "caller"; text: string }[]
  bestTime: string
  address: string
  needsCallback: boolean
  inProgress: boolean
}

export type OwnerView = {
  slug: string
  shop: string
  city: string
  owner: string
  greeting: string
  paused: boolean
  presence: Presence
  live: { startedAt: string; caller: string } | null
  callbacks: CallRow[]
  recent: CallRow[]
  examples: CallRow[]
  callsError: boolean
  daysLeft: number
  minutes: number
  ends: string
  settings: OwnerSettingsPatch
  hoursLabel: string
  answersLabel: string
  servicesLabel: string
  afterHoursLabel: string
  transferLabel: string
  voiceLabel: string
  notes: { id: string; message: string; createdAt: string }[]
  doneIds: string[]
  disclosure: string
}

export function fixtureViewOptions(state: string | undefined) {
  if (!demoFixtureEnabled()) return {}
  return {
    empty: state === "empty",
    fail: state === "error",
    long: state === "long",
  }
}

export async function loadOwnerView(
  opened: { profile: DemoProfileRecord; access: OwnerAccessRecord },
  now = new Date(),
  options: { empty?: boolean; fail?: boolean; long?: boolean } = {},
): Promise<OwnerView> {
  if (demoFixtureEnabled() && process.env.DEMO_FIXTURE_DELAY === "1") {
    await new Promise((resolve) => setTimeout(resolve, 3000))
  }
  const profile = opened.profile
  const shop = profile.profile
  const empty = options.empty || (demoFixtureEnabled() && process.env.DEMO_FIXTURE_EMPTY === "1")
  const fail = options.fail || (demoFixtureEnabled() && process.env.DEMO_FIXTURE_FAIL === "calls")
  const calls = empty
    ? { ok: true as const, data: [] }
    : fail
      ? { ok: false as const, reason: "error" as const, error: "Couldn't load calls." }
      : await listProfileCalls(profile.id)
  const notes = await listSupportMessages(profile.id)
  const dial = await activeDialIn()
  const sessions = await listLineSessions()
  const mine = sessions.ok ? sessions.data.find((session) => session.profileId === profile.id) ?? null : null
  const onDemoLine = Boolean(dial.ok && dial.data && dial.data.profile.id === profile.id)
  const expired = Boolean(mine?.dialInExpiresAt && Date.parse(mine.dialInExpiresAt) <= now.getTime())
  const hoursDetail = hoursPhrase(shop.hours, shop.timezone, now)
  const presence = receptionistPresence({
    paused: profile.paused,
    archived: shop.status === "archived",
    dialInEnabled: process.env.DEMO_DIAL_IN_ENABLED === "1",
    sessionConfigured: Boolean(mine && !mine.endedAt && mine.dialInActive),
    expired,
    onDemoLine,
    hoursDetail,
  })

  const fixture = demoFixtureEnabled()
  const stored = calls.ok
    ? calls.data.map((call) => liveCallFromRecord({
        id: call.id,
        startedAt: call.startedAt,
        callerLast4: call.callerLast4,
        summary: call.summary,
        durationMs: call.durationMs,
        status: call.status,
        transcript: call.transcript,
        extracted: call.extracted,
      }))
    : []
  const samples = empty ? [] : sampleCalls(shop, profile.id, now).slice().reverse()
  const real = fixture ? [] : stored
  const examples = [...(fixture ? stored : []), ...samples]
  const rows = (list: OwnerCall[], simulated: boolean) => list.map((call) => toRow(call, simulated, shop.timezone, now))
  const realRows = rows(real, false)
  const exampleRows = rows(examples, true)
  const done = new Set(profile.ownerApp.doneLeadIds)
  const callbacks = realRows.filter((call) => call.needsCallback && !done.has(call.id) && !call.inProgress)
  const recent = realRows.filter((call) => !call.inProgress).slice(0, 5)
  const liveRecord = calls.ok ? activeCall(calls.data, now.getTime()) : null
  const live = !fixture && liveRecord?.startedAt
    ? { startedAt: liveRecord.startedAt, caller: liveRecord.callerLast4 ? `Caller ••${liveRecord.callerLast4}` : "Caller" }
    : null
  const shown = live
    ? { ...presence, state: "call" as const, label: "On a call now", detail: live.caller, scope: presence.scope }
    : presence

  const long = options.long || (demoFixtureEnabled() && process.env.DEMO_FIXTURE_LONG === "1")
  const businessName = long ? "Keller Family Dental of North Texas" : shop.businessName
  if (long && exampleRows[0]) {
    exampleRows[0] = {
      ...exampleRows[0],
      caller: "Alexandria Montgomery-Vasquez",
      reason: "The upstairs unit stopped cooling overnight and the hallway is warm. She wants someone to look at it this week, and she also asked about the filter size, the thermostat batteries, and whether the visit can happen after school pickup.",
    }
  }

  const voice = demoVoices.find((item) => item.id === shop.voiceId)?.label ?? "Voice"
  const personality = personalities[shop.personality]?.label.split("&")[0]?.trim().toLowerCase() ?? shop.personality
  const services = shop.services
  const app = profile.ownerApp
  return {
    slug: profile.slug ?? "",
    shop: businessName,
    city: shop.city,
    owner: shop.ownerFirstName,
    greeting: greetingFor(now, shop.timezone, shop.ownerFirstName),
    paused: profile.paused,
    presence: shown,
    live,
    callbacks,
    recent,
    examples: exampleRows,
    callsError: !calls.ok,
    daysLeft: daysRemaining(opened.access.createdAt, now.getTime()),
    minutes: minutesUsed((calls.ok ? calls.data : []).map((call) => call.durationMs)),
    ends: new Intl.DateTimeFormat("en-US", { timeZone: shop.timezone, month: "short", day: "numeric" }).format(new Date(opened.access.expiresAt)),
    settings: {
      greetingTail: shop.greetingTail,
      spokenName: shop.spokenName,
      hours: shop.hours,
      faqs: shop.faqs.map((item) => ({ q: item.q, a: item.a })),
      services: [...shop.services],
      personality: shop.personality,
      voiceId: shop.voiceId,
      afterHours: app.afterHours,
      transferNumber: app.transferNumber,
      notifyEmail: app.notifyEmail,
      notifySummaries: app.notifySummaries,
    },
    hoursLabel: hoursRows(shop.hours).map((row) => `${row.label} ${row.value}`).join(", "),
    answersLabel: shop.faqs.length === 1 ? "1 question" : `${shop.faqs.length} questions`,
    servicesLabel: services.length === 0 ? "None yet" : services.length === 1 ? services[0]! : `${services[0]}, +${services.length - 1}`,
    afterHoursLabel: app.afterHours === "say_closed" ? "Say you're closed, then take a message" : "Take a message",
    transferLabel: app.transferNumber ? `To ${maskTransfer(app.transferNumber)}` : "Off",
    voiceLabel: `${voice}, ${personality}`,
    notes: notes.ok ? notes.data.map((note) => ({ id: note.id, message: note.message, createdAt: note.createdAt })) : [],
    doneIds: app.doneLeadIds,
    disclosure: shop.greeting,
  }
}

function toRow(call: OwnerCall, simulated: boolean, timeZone: string, now: Date): CallRow {
  const when = stamp(call.at, timeZone, now)
  const callback = presentCallback({ simulated, last4: call.callbackLast4, extracted: call.extracted })
  const address = call.extracted.find((item) => /address/i.test(item.label))?.value ?? ""
  const best = call.extracted.find((item) => /time/i.test(item.label))?.value ?? ""
  return {
    id: call.id,
    simulated,
    caller: simulated ? call.caller : call.caller,
    reason: call.issue,
    at: call.at,
    day: when.day,
    time: when.time,
    outcome: call.outcome || kindLabels[call.kind],
    kind: call.kind,
    callbackDisplay: callback.display,
    callbackTel: dialableTel(callback.tel, callback.fictional),
    fictional: callback.fictional,
    duration: formatDuration(call.durationMs),
    summary: call.summary,
    transcript: call.transcript,
    bestTime: best,
    address,
    needsCallback: call.kind === "message" || call.kind === "transferred",
    inProgress: call.source === "live",
  }
}

function stamp(at: string, timeZone: string, now: Date) {
  const date = new Date(at)
  const key = dayKey(date, timeZone)
  const today = dayKey(now, timeZone)
  const yesterday = dayKey(new Date(now.getTime() - 86_400_000), timeZone)
  const time = new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", minute: "2-digit" }).format(date)
  const day = key === today ? "Today" : key === yesterday ? "Yesterday" : new Intl.DateTimeFormat("en-US", { timeZone, month: "short", day: "numeric" }).format(date)
  return { day, time }
}

function dayKey(date: Date, timeZone: string) {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(date)
}

function greetingFor(now: Date, timeZone: string, firstName: string) {
  const hour = Number(new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", hourCycle: "h23" }).format(now))
  const part = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"
  const name = firstName.replace(/\s+/g, " ").trim() || "there"
  return `Good ${part}, ${name}`
}

function maskTransfer(value: string) {
  const digits = value.replace(/\D/g, "")
  if (digits.length < 4) return "a saved number"
  return `(•••) •••-${digits.slice(-4)}`
}

export function callbackCount(view: Pick<OwnerView, "callbacks">) {
  return view.callbacks.length
}

export { leadsFromCalls }
