import "server-only"

import { dialableTel, fictionalCallback, presentCallback } from "./callback-display.ts"
import { demoFixtureEnabled } from "./fixture-mode.ts"
import { hoursRows } from "./hours.ts"
import { formatDuration, activeCall, minutesUsed } from "./owner-copy.ts"
import { hoursPhrase, receptionistPresence } from "./receptionist-status.ts"
import { kindLabels, leadsFromCalls, liveCallFromRecord, sampleCalls, type OwnerCall } from "./sample-data.ts"
import { demoVoices } from "./schema.ts"
import { activeDialIn, listLineSessions, listProfileCalls, listSupportMessages } from "./store.ts"
import { personalities } from "../receptionist/studio/personalities.ts"
import type { OwnerSettingsPatch } from "./owner-settings.ts"

import type { WorkspaceView, CallRow } from "../workspaces/model.ts"
import type { SalesSession } from "./owner-gate.ts"

export type OwnerView = WorkspaceView & {
  revision: string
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
  opened: SalesSession | { profile: SalesSession["profile"]; scope: {namespace:"sales";id:string}; access: null },
  now = new Date(),
  options: { empty?: boolean; fail?: boolean; long?: boolean } = {},
): Promise<OwnerView> {
  if (demoFixtureEnabled() && process.env.DEMO_FIXTURE_DELAY === "1") {
    await new Promise((resolve) => setTimeout(resolve, 3000))
  }
  const profile = opened.profile
  if (opened.scope.namespace !== "sales" || opened.scope.id !== profile.id) throw new Error("Invalid workspace scope")
  const shop = profile.profile
  const empty = options.empty || (demoFixtureEnabled() && process.env.DEMO_FIXTURE_EMPTY === "1")
  const fail = options.fail || (demoFixtureEnabled() && process.env.DEMO_FIXTURE_FAIL === "calls")
  const [calls, notes, dial, sessions] = await Promise.all([
    empty
      ? { ok: true as const, data: [] }
      : fail
        ? { ok: false as const, reason: "error" as const, error: "Couldn't load calls." }
        : listProfileCalls(profile.id),
    listSupportMessages(profile.id),
    activeDialIn(),
    listLineSessions(),
  ])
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
  const review = fixture && process.env.DEMO_FIXTURE_WORKSPACE === "1"
  const stored = calls.ok
    ? calls.data.filter(call => call.profileId === opened.scope.id).map((call) => liveCallFromRecord({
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
  const real = fixture && !review ? [] : stored
  const examples = [...(fixture && !review ? stored : []), ...samples]
  const rows = (list: OwnerCall[], simulated: boolean) => list.map((call) => toRow(call, simulated, shop.timezone, now))
  const realRows = rows(real, false).map(row => review
    ? { ...row, ...reviewNumber(row) }
    : row)
  const exampleRows = rows(examples, true)
  const done = new Set(profile.ownerApp.doneLeadIds)
  const callbacks = realRows.filter((call) => call.needsCallback && !done.has(call.id) && !call.inProgress)
  const recent = realRows.filter((call) => !call.inProgress).slice(0, 5)
  const liveRecord = calls.ok ? activeCall(calls.data, now.getTime()) : null
  const live = !fixture && liveRecord?.startedAt
    ? { startedAt: liveRecord.startedAt, caller: liveRecord.callerLast4 ? `Caller ••${liveRecord.callerLast4}` : "Caller" }
    : null
  const shown = !sessions.ok || !dial.ok
    ? { state: "unset" as const, label: "Status unavailable", detail: "We couldn’t verify the line status.", scope: "none" as const }
    : live
    ? { ...presence, state: "call" as const, label: "On a call now", detail: live.caller, scope: presence.scope }
    : presence

  const long = options.long || (demoFixtureEnabled() && process.env.DEMO_FIXTURE_LONG === "1")
  const businessName = long ? "Keller Family Dental of North Texas" : shop.businessName
  const first = realRows.find(call => !call.inProgress) ?? exampleRows[0]
  if (long && first) {
    Object.assign(first, {
      caller: "Alexandria Montgomery-Vasquez",
      summary: "Alexandria asked the office to call before noon. No appointment was confirmed.",
      transcript: [],
      reason: "A crown came loose last night. She would like to speak to the office about an appointment this week and asked which insurance documents to bring if this is her first visit.",
    })
  }

  const voice = demoVoices.find((item) => item.id === shop.voiceId)?.label ?? "Voice"
  const personality = personalities[shop.personality]?.label.split("&")[0]?.trim().toLowerCase() ?? shop.personality
  const services = shop.services
  const app = profile.ownerApp
  const ends = !opened.access ? "" : new Intl.DateTimeFormat("en-US", { timeZone: shop.timezone, month: "short", day: "numeric" }).format(new Date(opened.access.expiresAt))
  return {
    access: { kind: "demo", ends, review },
    base: `/o/${profile.slug}`,
    calls: realRows.filter(call => !call.inProgress),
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
    revision: profile.updatedAt,
    daysLeft: !opened.access ? 0 : Math.max(0, Math.ceil((Date.parse(opened.access.expiresAt) - now.getTime()) / 86_400_000)),
    minutes: minutesUsed((calls.ok ? calls.data : []).map((call) => call.durationMs), Infinity),
    ends,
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
    doneIds: app.doneLeadIds.filter(id => realRows.some(call => call.id === id)),
    disclosure: shop.greeting,
  }
}

// Local browser tests exercise the same callback writes, with no dialable numbers.
function reviewNumber(row: CallRow) {
  return { callbackDisplay: fictionalCallback(row.callbackDisplay).display, callbackTel: null, fictional: true }
}

function toRow(call: OwnerCall, simulated: boolean, timeZone: string, now: Date): CallRow {
  const when = !Number.isFinite(Date.parse(call.at)) || Date.parse(call.at) === 0 ? { day: "", time: "Time unavailable" } : stamp(call.at, timeZone, now)
  const callback = presentCallback({ simulated, last4: call.callbackLast4, extracted: call.extracted })
  const address = call.extracted.find(item => /^(service |street |property |job )?address$/i.test(item.label.trim()))?.value ?? ""
  const best = call.extracted.find(item => /^(best( call ?back)? time|call ?back time|preferred( call ?back)? time|time)$/i.test(item.label.trim()))?.value ?? ""
  return {
    id: call.id,
    simulated,
    caller: call.caller,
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

/** Keep settings, notification recipients and private support messages off the inbox payload. */
export async function loadWorkspaceView(...args: Parameters<typeof loadOwnerView>): Promise<WorkspaceView> {
  const view = await loadOwnerView(...args)
  return {
    base: view.base, access: view.access, slug: view.slug, shop: view.shop, city: view.city,
    owner: view.owner, greeting: view.greeting, paused: view.paused, presence: view.presence,
    live: view.live, calls: view.calls, recent: view.recent, callbacks: view.callbacks, examples: view.examples,
    doneIds: view.doneIds, callsError: view.callsError,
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
