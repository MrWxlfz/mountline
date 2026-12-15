"use client"

import Link from "next/link"
import { useState, useTransition } from "react"
import { DemoQr } from "@/components/receptionist-portal/demo-qr"
import { activateDialIn, archiveDemo, duplicateDemo, resetDemo, saveDemo } from "@/app/demo/actions"
import { formatDollars, monthlyMissedRevenueCents } from "@/lib/demo/calculator"
import { AI_RECORDING_DISCLOSURE } from "@/lib/demo/disclosure"
import { fixtureLiveCall } from "@/lib/demo/fixture"
import { dayIds, dayLabels, formatHours, type DayHours } from "@/lib/demo/hours"
import { displayPhone } from "@/lib/demo/phones"
import { formatCallTime, ownerFeed } from "@/lib/demo/sample-data"
import { demoTimezones, demoVoices, type DemoProfile } from "@/lib/demo/schema"
import { Initials } from "./initials"
import { DemoTabs, type DemoTab } from "./tabs"
import { WebCall } from "./web-call"

type Tab = Exclude<DemoTab, "owner">

export function Workspace({
  id,
  initial,
  industries,
  sessionId,
  dialInEnabled,
  dialInActive,
  number,
  callsConfigured,
  initialTab = "overview",
  previewLive = false,
  calls = [],
  nowIso,
}: {
  id: string
  initial: DemoProfile
  industries: { id: string; label: string }[]
  sessionId: string | null
  dialInEnabled: boolean
  dialInActive: boolean
  number: string | null
  callsConfigured: boolean
  initialTab?: Tab
  previewLive?: boolean
  calls?: {
    id: string
    startedAt: string | null
    callerLast4: string | null
    summary: string | null
    transcript: { role: string; text: string }[]
    extracted: { label: string; value: string }[]
  }[]
  nowIso: string
}) {
  const [draft, setDraft] = useState(initial)
  const [tab, setTab] = useState<Tab>(initialTab)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const [dial, setDial] = useState(dialInActive)
  const industry = industries.find((item) => item.id === draft.industry)?.label ?? draft.industry

  function patch<K extends keyof DemoProfile>(key: K, value: DemoProfile[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
    setNotice(null)
  }

  function save() {
    setError(null)
    const input = { ...draft }
    delete (input as { greeting?: string }).greeting
    startTransition(async () => {
      const result = await saveDemo(id, input)
      if (!result.ok) {
        setError(result.error)
        return
      }
      setDraft(result.profile)
      setNotice("Saved.")
    })
  }

  const estimate = formatDollars(monthlyMissedRevenueCents(draft))

  return (
    <>
      <div className="dp-pagehead">
        <div className="dp-ident">
          <Initials name={draft.businessName} color={draft.brandColor} size={28} />
          <div>
            <h1>{draft.businessName}</h1>
            <p className="dp-status">
              <i className="dp-dot" data-tone={draft.status === "ready" ? "ok" : "idle"} aria-hidden="true" />
              {statusLabel(draft.status)}
              <span className="dp-quiet">· {draft.city}</span>
            </p>
          </div>
        </div>
        <div className="dp-pagehead-actions">
          <Link href={`/demo/${id}/owner`} className="dp-btn-line">Owner view</Link>
          <details className="dp-menu">
            <summary className="dp-btn-line">More</summary>
            <div className="dp-menu-pop" role="menu">
              <button type="button" role="menuitem" disabled={pending} onClick={() => startTransition(() => { void duplicateDemo(id) })}>Duplicate</button>
              <button type="button" role="menuitem" disabled={pending} onClick={() => startTransition(() => { void archiveDemo(id) })}>Archive</button>
            </div>
          </details>
        </div>
      </div>
      <DemoTabs id={id} active={tab} onSelect={setTab} />

      <div className="dp-work">
        <div className="dp-stack">
          {tab === "overview" ? (
            <Overview draft={draft} industry={industry} profileId={id} calls={calls} nowIso={nowIso} />
          ) : (
            <section className="dp-card">
              {tab === "business" ? (
                <BusinessFields draft={draft} industries={industries} patch={patch} />
              ) : tab === "sam" ? (
                <SamFields draft={draft} patch={patch} />
              ) : (
                <CallerFields draft={draft} patch={patch} />
              )}
              {error ? <p className="dp-error">{error}</p> : null}
              {notice ? <p className="dp-help">{notice}</p> : null}
              <div className="dp-actions">
                <button type="button" className="dp-btn" disabled={pending} onClick={save}>{pending ? "Saving…" : "Save"}</button>
              </div>
            </section>
          )}
          {tab === "overview" && error ? <p className="dp-error">{error}</p> : null}
        </div>

        <aside className="dp-run">
          <WebCall profileId={id} configured={callsConfigured} preview={previewLive ? fixtureLiveCall(initial).transcript : null} />
          <section>
            <h2>Dial the demo line</h2>
            {number ? (
              <>
                <p className="dp-mono dp-phone">{displayPhone(number)}</p>
                {number === "+18176326909" ? <span className="dp-qr-tile"><DemoQr className="dp-qr" /></span> : null}
                <p>
                  {dialInEnabled
                    ? dial
                      ? "This demo is active for dial-in for the next hour."
                      : "Dial-in routing is on. Activate it when you're about to hand someone the phone."
                    : "Dial-in routing is off. The code still dials this number."}
                </p>
                {sessionId && dialInEnabled ? (
                  <button
                    type="button"
                    className="dp-btn-line"
                    onClick={() => startTransition(async () => {
                      const result = await activateDialIn(sessionId, !dial)
                      if (!result.ok) setError(result.error)
                      else setDial(result.active)
                    })}
                  >
                    {dial ? "Turn dial-in off" : "Activate for dial-in"}
                  </button>
                ) : null}
              </>
            ) : (
              <p>The demo number is not configured.</p>
            )}
          </section>
          <section>
            <h2>Missed calls</h2>
            <p className="dp-money dp-mono">{estimate}</p>
            <p>Estimated missed revenue in a month. Your numbers, not a promise.</p>
          </section>
          <button
            type="button"
            className="dp-btn-line"
            disabled={pending}
            onClick={() => startTransition(async () => {
              const result = await resetDemo(id)
              if (result && !result.ok) setError(result.error)
            })}
          >
            Reset this demo
          </button>
        </aside>
      </div>
    </>
  )
}

function Overview({
  draft,
  industry,
  profileId,
  calls,
  nowIso,
}: {
  draft: DemoProfile
  industry: string
  profileId: string
  calls: NonNullable<Parameters<typeof Workspace>[0]["calls"]>
  nowIso: string
}) {
  const now = new Date(nowIso)
  const recent = ownerFeed({ profile: draft, profileId, live: calls, now, liveOnly: false }).slice(0, 5)
  return (
    <>
    <section className="dp-card">
      <Setting title="Business" hint={industry}>
        <p>{draft.businessName}</p>
        <p>{draft.city}</p>
      </Setting>
      <Setting title="Status">
        <span className="dp-status">
          <i className="dp-dot" data-tone={draft.status === "ready" ? "ok" : "idle"} aria-hidden="true" />
          {statusLabel(draft.status)}
        </span>
      </Setting>
      <Setting title="Hours" hint={draft.timezone}>
        <p>{formatHours(draft.hours, draft.timezone)}</p>
      </Setting>
      <Setting title="Greeting">
        <p className="dp-lock">{draft.greeting}</p>
      </Setting>
    </section>
    <section className="dp-recent" aria-label="Recent calls">
      <div className="dp-recent-head">
        <h2>Recent calls</h2>
        {recent.length ? <Link href={`/demo/${profileId}/owner`}>View all in owner view</Link> : null}
      </div>
      {recent.length === 0 ? <p className="dp-quiet dp-recent-empty">No calls yet.</p> : (
        <div className="dp-calls" role="table">
          <div className="dp-chead" role="row">
            <span>Caller</span>
            <span>Reason</span>
            <span>Outcome</span>
            <span>Time</span>
          </div>
          {recent.map((call) => (
            <div key={call.id} className="dp-crow" role="row">
              <span className="dp-caller">
                <i className="dp-dot" data-tone={call.source === "live" ? "ok" : call.urgency === "routine" ? "idle" : "wait"} aria-hidden="true" />
                <strong>{call.caller}</strong>
              </span>
              <span>{call.issue}</span>
              <span>{call.outcome}</span>
              <time className="dp-mono" dateTime={call.at}>{formatCallTime(call.at, now, draft.timezone)}</time>
            </div>
          ))}
        </div>
      )}
    </section>
    </>
  )
}

function Setting({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="dp-set">
      <div>
        <h3>{title}</h3>
        {hint ? <p>{hint}</p> : null}
      </div>
      <div className="dp-set-control">{children}</div>
    </div>
  )
}

function BusinessFields({
  draft,
  industries,
  patch,
}: {
  draft: DemoProfile
  industries: { id: string; label: string }[]
  patch: <K extends keyof DemoProfile>(key: K, value: DemoProfile[K]) => void
}) {
  return (
    <div className="dp-sets">
      <Setting title="Business name">
        <input type="text" aria-label="Business name" value={draft.businessName} onChange={(event) => patch("businessName", event.target.value)} />
      </Setting>
      <Setting title="How Sam says it">
        <input type="text" aria-label="How Sam says it" value={draft.spokenName} onChange={(event) => patch("spokenName", event.target.value)} />
      </Setting>
      <Setting title="City">
        <input type="text" aria-label="City" value={draft.city} onChange={(event) => patch("city", event.target.value)} />
      </Setting>
      <Setting title="Business type">
        <select aria-label="Business type" value={draft.industry} onChange={(event) => patch("industry", event.target.value as DemoProfile["industry"])}>
          {industries.map((industry) => <option key={industry.id} value={industry.id}>{industry.label}</option>)}
        </select>
      </Setting>
      <Setting title="Time zone">
        <select aria-label="Time zone" value={draft.timezone} onChange={(event) => patch("timezone", event.target.value as DemoProfile["timezone"])}>
          {demoTimezones.map((zone) => <option key={zone} value={zone}>{zone}</option>)}
        </select>
      </Setting>
      <Setting title="Website">
        <input type="url" aria-label="Website" value={draft.websiteUrl} onChange={(event) => patch("websiteUrl", event.target.value)} placeholder="https://" />
      </Setting>
      <Setting title="Hours">
        <div className="dp-hours">
          {dayIds.map((day) => {
            const hours = draft.hours.find((item) => item.day === day) ?? { day, closed: true, open: "08:00", close: "17:00" }
            return (
              <div key={day} className="dp-hours-row" data-closed={hours.closed ? "true" : "false"}>
                <span>{dayLabels[day]}</span>
                <input type="time" value={hours.open} disabled={hours.closed} aria-disabled={hours.closed} aria-label={`${dayLabels[day]} open`} onChange={(event) => updateHours(draft.hours, day, { open: event.target.value }, patch)} />
                <input type="time" value={hours.close} disabled={hours.closed} aria-disabled={hours.closed} aria-label={`${dayLabels[day]} close`} onChange={(event) => updateHours(draft.hours, day, { close: event.target.value }, patch)} />
                <label className="dp-check">
                  <input type="checkbox" checked={hours.closed} onChange={(event) => updateHours(draft.hours, day, { closed: event.target.checked }, patch)} /> Closed
                </label>
              </div>
            )
          })}
        </div>
      </Setting>
      <Setting title="Services, one per line">
        <textarea aria-label="Services, one per line" value={draft.services.join("\n")} onChange={(event) => patch("services", lines(event.target.value))} />
      </Setting>
      <Setting title="Service area, one place per line">
        <textarea aria-label="Service area, one place per line" value={draft.serviceArea.join("\n")} onChange={(event) => patch("serviceArea", lines(event.target.value))} />
      </Setting>
      <Setting title="Pricing policy">
        <textarea aria-label="Pricing policy" value={draft.pricingPolicy} onChange={(event) => patch("pricingPolicy", event.target.value)} />
      </Setting>
      <Setting title="Brand color">
        <span className="dp-color">
          <input type="color" value={draft.brandColor} onChange={(event) => patch("brandColor", event.target.value.toUpperCase())} aria-label="Brand color" />
          <input type="text" value={draft.brandColor} aria-label="Brand color hex" onChange={(event) => patch("brandColor", event.target.value)} />
        </span>
      </Setting>
    </div>
  )
}

function SamFields({ draft, patch }: { draft: DemoProfile; patch: <K extends keyof DemoProfile>(key: K, value: DemoProfile[K]) => void }) {
  return (
    <div className="dp-sets">
      <Setting title="Disclosure" hint="This sentence stays. Sam says it is an AI and that the call is recorded.">
        <p className="dp-lock">{AI_RECORDING_DISCLOSURE}</p>
      </Setting>
      <Setting title="What Sam says next">
        <textarea aria-label="What Sam says next" value={draft.greetingTail} onChange={(event) => patch("greetingTail", event.target.value)} />
      </Setting>
      <Setting title="Voice">
        <select aria-label="Voice" value={draft.voiceId} onChange={(event) => patch("voiceId", event.target.value as DemoProfile["voiceId"])}>
          {demoVoices.map((voice) => <option key={voice.id} value={voice.id}>{voice.label}</option>)}
        </select>
      </Setting>
      <Setting title="Manner">
        <select aria-label="Manner" value={draft.personality} onChange={(event) => patch("personality", event.target.value as DemoProfile["personality"])}>
          <option value="warm">Warm</option>
          <option value="polished">Polished</option>
          <option value="casual">Casual</option>
        </select>
      </Setting>
      <Setting title="Answers Sam can give">
        <div className="dp-stack">
          {draft.faqs.map((faq, index) => (
            <div key={index} className="dp-row">
              <input type="text" value={faq.q} aria-label={`Question ${index + 1}`} onChange={(event) => updateFaq(draft.faqs, index, { q: event.target.value }, patch)} />
              <textarea value={faq.a} aria-label={`Answer ${index + 1}`} onChange={(event) => updateFaq(draft.faqs, index, { a: event.target.value }, patch)} />
              <button type="button" className="dp-btn-ghost" onClick={() => patch("faqs", draft.faqs.filter((_, item) => item !== index))}>Remove</button>
            </div>
          ))}
          <button type="button" className="dp-btn-line" disabled={draft.faqs.length >= 12} onClick={() => patch("faqs", [...draft.faqs, { q: "", a: "" }])}>Add an answer</button>
        </div>
      </Setting>
    </div>
  )
}

function CallerFields({ draft, patch }: { draft: DemoProfile; patch: <K extends keyof DemoProfile>(key: K, value: DemoProfile[K]) => void }) {
  return (
    <div className="dp-sets">
      <Setting title="Sample callers" hint="Ready demos need at least three sample callers. Outcomes stay as requests sent to the owner.">
        <div className="dp-stack">
          {draft.sampleCallers.map((caller, index) => (
            <div key={index} className="dp-row">
              <input type="text" value={caller.name} aria-label={`Caller ${index + 1} name`} onChange={(event) => updateCaller(draft.sampleCallers, index, { name: event.target.value }, patch)} />
              <input type="text" value={caller.issue} aria-label={`Caller ${index + 1} request`} onChange={(event) => updateCaller(draft.sampleCallers, index, { issue: event.target.value }, patch)} />
              <select value={caller.urgency} aria-label={`Caller ${index + 1} urgency`} onChange={(event) => updateCaller(draft.sampleCallers, index, { urgency: event.target.value as DemoProfile["sampleCallers"][number]["urgency"] }, patch)}>
                <option value="routine">Routine</option>
                <option value="soon">Soon</option>
                <option value="urgent">Urgent</option>
              </select>
              <input type="text" value={caller.outcome} aria-label={`Caller ${index + 1} outcome`} onChange={(event) => updateCaller(draft.sampleCallers, index, { outcome: event.target.value }, patch)} />
              <button type="button" className="dp-btn-ghost" onClick={() => patch("sampleCallers", draft.sampleCallers.filter((_, item) => item !== index))}>Remove</button>
            </div>
          ))}
          <button type="button" className="dp-btn-line" disabled={draft.sampleCallers.length >= 6} onClick={() => patch("sampleCallers", [...draft.sampleCallers, { name: "", issue: "", urgency: "routine", outcome: "Request sent to the owner" }])}>Add a sample caller</button>
        </div>
      </Setting>
      <Setting title="Typical job value, in dollars">
        <input type="number" min={0} aria-label="Typical job value, in dollars" value={Math.round(draft.avgJobValueCents / 100)} onChange={(event) => patch("avgJobValueCents", Math.round(Number(event.target.value) * 100))} />
      </Setting>
      <Setting title="Missed calls each week">
        <input type="number" min={0} aria-label="Missed calls each week" value={draft.missedCallsPerWeek} onChange={(event) => patch("missedCallsPerWeek", Number(event.target.value))} />
      </Setting>
      <Setting title="Close rate, percent">
        <input type="number" min={0} max={100} aria-label="Close rate, percent" value={draft.closeRatePct} onChange={(event) => patch("closeRatePct", Number(event.target.value))} />
      </Setting>
      <Setting title="Status">
        <select aria-label="Status" value={draft.status} onChange={(event) => patch("status", event.target.value as DemoProfile["status"])}>
          <option value="draft">Draft</option>
          <option value="ready">Ready</option>
          <option value="archived">Archived</option>
        </select>
      </Setting>
    </div>
  )
}

function lines(value: string) {
  return value.split("\n").map((line) => line.trim()).filter(Boolean)
}

function updateHours(
  hours: DayHours[],
  day: DayHours["day"],
  change: Partial<DayHours>,
  patch: <K extends keyof DemoProfile>(key: K, value: DemoProfile[K]) => void,
) {
  patch("hours", hours.map((item) => (item.day === day ? { ...item, ...change } : item)))
}

function updateFaq(
  faqs: DemoProfile["faqs"],
  index: number,
  change: Partial<DemoProfile["faqs"][number]>,
  patch: <K extends keyof DemoProfile>(key: K, value: DemoProfile[K]) => void,
) {
  patch("faqs", faqs.map((item, itemIndex) => (itemIndex === index ? { ...item, ...change } : item)))
}

function updateCaller(
  callers: DemoProfile["sampleCallers"],
  index: number,
  change: Partial<DemoProfile["sampleCallers"][number]>,
  patch: <K extends keyof DemoProfile>(key: K, value: DemoProfile[K]) => void,
) {
  patch("sampleCallers", callers.map((item, itemIndex) => (itemIndex === index ? { ...item, ...change } : item)))
}

function statusLabel(status: DemoProfile["status"]) {
  if (status === "ready") return "Ready"
  if (status === "archived") return "Archived"
  return "Draft"
}
