"use client"

import Link from "next/link"
import { useState, useTransition } from "react"
import { DemoQr } from "@/components/receptionist-portal/demo-qr"
import { activateDialIn, archiveDemo, duplicateDemo, resetDemo, saveDemo } from "@/app/demo/actions"
import { formatDollars, monthlyMissedRevenueCents } from "@/lib/demo/calculator"
import { AI_RECORDING_DISCLOSURE } from "@/lib/demo/disclosure"
import { dayIds, dayLabels, type DayHours } from "@/lib/demo/hours"
import { displayPhone } from "@/lib/demo/phones"
import { demoTimezones, demoVoices, type DemoProfile } from "@/lib/demo/schema"
import { Initials } from "./initials"
import { WebCall } from "./web-call"

type Tab = "business" | "sam" | "callers"

export function Workspace({
  id,
  initial,
  industries,
  sessionId,
  dialInEnabled,
  dialInActive,
  number,
  callsConfigured,
}: {
  id: string
  initial: DemoProfile
  industries: { id: string; label: string }[]
  sessionId: string | null
  dialInEnabled: boolean
  dialInActive: boolean
  number: string | null
  callsConfigured: boolean
}) {
  const [draft, setDraft] = useState(initial)
  const [tab, setTab] = useState<Tab>("business")
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const [dial, setDial] = useState(dialInActive)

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
      <div className="dp-bar">
        <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
          <Initials name={draft.businessName} color={draft.brandColor} size={48} />
          <div>
            <h1>{draft.businessName}</h1>
            <p>{draft.city} · {statusLabel(draft.status)}</p>
          </div>
        </div>
        <div className="dp-actions">
          <Link href={`/demo/${id}/owner`} className="dp-btn">Owner view</Link>
          <button type="button" className="dp-btn-line" disabled={pending} onClick={() => startTransition(() => { void duplicateDemo(id) })}>Duplicate</button>
          <button type="button" className="dp-btn-line" disabled={pending} onClick={() => startTransition(() => { void archiveDemo(id) })}>Archive</button>
        </div>
      </div>

      <div className="dp-work">
        <section className="dp-panel">
          <div className="dp-tabs" role="tablist">
            {(["business", "sam", "callers"] as const).map((item) => (
              <button key={item} type="button" role="tab" aria-selected={tab === item} data-on={tab === item} onClick={() => setTab(item)}>
                {item === "business" ? "Business" : item === "sam" ? "Sam" : "Callers"}
              </button>
            ))}
          </div>
          {tab === "business" ? (
            <BusinessFields draft={draft} industries={industries} patch={patch} />
          ) : tab === "sam" ? (
            <SamFields draft={draft} patch={patch} />
          ) : (
            <CallerFields draft={draft} patch={patch} />
          )}
          {error ? <p className="dp-error" style={{ marginTop: 14 }}>{error}</p> : null}
          {notice ? <p className="dp-help" style={{ marginTop: 14 }}>{notice}</p> : null}
          <div className="dp-actions" style={{ marginTop: 16 }}>
            <button type="button" className="dp-btn" disabled={pending} onClick={save}>{pending ? "Saving…" : "Save"}</button>
          </div>
        </section>

        <aside className="dp-side">
          <WebCall profileId={id} configured={callsConfigured} />
          <section>
            <h2>Dial the demo line</h2>
            {number ? (
              <>
                <p>{displayPhone(number)}</p>
                {number === "+18176326909" ? <DemoQr className="dp-qr" /> : null}
                <p style={{ marginTop: 8 }}>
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
                    style={{ marginTop: 10 }}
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
            <p className="dp-money">{estimate}</p>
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
    <div className="dp-fields">
      <label>
        <span>Business name</span>
        <input type="text" value={draft.businessName} onChange={(event) => patch("businessName", event.target.value)} />
      </label>
      <div className="dp-two">
        <label>
          <span>How Sam says it</span>
          <input type="text" value={draft.spokenName} onChange={(event) => patch("spokenName", event.target.value)} />
        </label>
        <label>
          <span>City</span>
          <input type="text" value={draft.city} onChange={(event) => patch("city", event.target.value)} />
        </label>
      </div>
      <div className="dp-two">
        <label>
          <span>Business type</span>
          <select value={draft.industry} onChange={(event) => patch("industry", event.target.value as DemoProfile["industry"])}>
            {industries.map((industry) => <option key={industry.id} value={industry.id}>{industry.label}</option>)}
          </select>
        </label>
        <label>
          <span>Time zone</span>
          <select value={draft.timezone} onChange={(event) => patch("timezone", event.target.value as DemoProfile["timezone"])}>
            {demoTimezones.map((zone) => <option key={zone} value={zone}>{zone}</option>)}
          </select>
        </label>
      </div>
      <label>
        <span>Website</span>
        <input type="url" value={draft.websiteUrl} onChange={(event) => patch("websiteUrl", event.target.value)} placeholder="https://" />
      </label>
      <div className="dp-field">
        <span>Hours</span>
        <div className="dp-hours">
          {dayIds.map((day) => {
            const hours = draft.hours.find((item) => item.day === day) ?? { day, closed: true, open: "08:00", close: "17:00" }
            return (
              <div key={day} className="dp-hours-row" data-closed={hours.closed ? "true" : "false"}>
                <span>{dayLabels[day]}</span>
                <input type="time" value={hours.open} disabled={hours.closed} aria-disabled={hours.closed} onChange={(event) => updateHours(draft.hours, day, { open: event.target.value }, patch)} />
                <input type="time" value={hours.close} disabled={hours.closed} aria-disabled={hours.closed} onChange={(event) => updateHours(draft.hours, day, { close: event.target.value }, patch)} />
                <label className="dp-help">
                  <input type="checkbox" checked={hours.closed} onChange={(event) => updateHours(draft.hours, day, { closed: event.target.checked }, patch)} /> Closed
                </label>
              </div>
            )
          })}
        </div>
      </div>
      <label>
        <span>Services, one per line</span>
        <textarea value={draft.services.join("\n")} onChange={(event) => patch("services", lines(event.target.value))} />
      </label>
      <label>
        <span>Service area, one place per line</span>
        <textarea value={draft.serviceArea.join("\n")} onChange={(event) => patch("serviceArea", lines(event.target.value))} />
      </label>
      <label>
        <span>Pricing policy</span>
        <textarea value={draft.pricingPolicy} onChange={(event) => patch("pricingPolicy", event.target.value)} />
      </label>
      <label>
        <span>Brand color</span>
        <span className="dp-color">
          <input type="color" value={draft.brandColor} onChange={(event) => patch("brandColor", event.target.value.toUpperCase())} aria-label="Brand color" />
          <input type="text" value={draft.brandColor} onChange={(event) => patch("brandColor", event.target.value)} />
        </span>
      </label>
    </div>
  )
}

function SamFields({ draft, patch }: { draft: DemoProfile; patch: <K extends keyof DemoProfile>(key: K, value: DemoProfile[K]) => void }) {
  return (
    <div className="dp-fields">
      <p className="dp-lock">{AI_RECORDING_DISCLOSURE}</p>
      <p className="dp-help">This sentence stays. Sam says it is an AI and that the call is recorded.</p>
      <label>
        <span>What Sam says next</span>
        <textarea value={draft.greetingTail} onChange={(event) => patch("greetingTail", event.target.value)} />
      </label>
      <div className="dp-two">
        <label>
          <span>Voice</span>
          <select value={draft.voiceId} onChange={(event) => patch("voiceId", event.target.value as DemoProfile["voiceId"])}>
            {demoVoices.map((voice) => <option key={voice.id} value={voice.id}>{voice.label}</option>)}
          </select>
        </label>
        <label>
          <span>Manner</span>
          <select value={draft.personality} onChange={(event) => patch("personality", event.target.value as DemoProfile["personality"])}>
            <option value="warm">Warm</option>
            <option value="polished">Polished</option>
            <option value="casual">Casual</option>
          </select>
        </label>
      </div>
      <div className="dp-field">
        <span>Answers Sam can give</span>
        {draft.faqs.map((faq, index) => (
          <div key={index} className="dp-row">
            <input type="text" value={faq.q} aria-label={`Question ${index + 1}`} onChange={(event) => updateFaq(draft.faqs, index, { q: event.target.value }, patch)} />
            <textarea value={faq.a} aria-label={`Answer ${index + 1}`} onChange={(event) => updateFaq(draft.faqs, index, { a: event.target.value }, patch)} />
            <button type="button" className="dp-btn-line" onClick={() => patch("faqs", draft.faqs.filter((_, item) => item !== index))}>Remove</button>
          </div>
        ))}
        <button type="button" className="dp-btn-line" disabled={draft.faqs.length >= 12} onClick={() => patch("faqs", [...draft.faqs, { q: "", a: "" }])}>Add an answer</button>
      </div>
    </div>
  )
}

function CallerFields({ draft, patch }: { draft: DemoProfile; patch: <K extends keyof DemoProfile>(key: K, value: DemoProfile[K]) => void }) {
  return (
    <div className="dp-fields">
      <p className="dp-help">Ready demos need at least three sample callers. Outcomes stay as requests sent to the owner.</p>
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
          <button type="button" className="dp-btn-line" onClick={() => patch("sampleCallers", draft.sampleCallers.filter((_, item) => item !== index))}>Remove</button>
        </div>
      ))}
      <button type="button" className="dp-btn-line" disabled={draft.sampleCallers.length >= 6} onClick={() => patch("sampleCallers", [...draft.sampleCallers, { name: "", issue: "", urgency: "routine", outcome: "Request sent to the owner" }])}>Add a sample caller</button>
      <div className="dp-two">
        <label>
          <span>Typical job value, in dollars</span>
          <input type="number" min={0} value={Math.round(draft.avgJobValueCents / 100)} onChange={(event) => patch("avgJobValueCents", Math.round(Number(event.target.value) * 100))} />
        </label>
        <label>
          <span>Missed calls each week</span>
          <input type="number" min={0} value={draft.missedCallsPerWeek} onChange={(event) => patch("missedCallsPerWeek", Number(event.target.value))} />
        </label>
      </div>
      <label>
        <span>Close rate, percent</span>
        <input type="number" min={0} max={100} value={draft.closeRatePct} onChange={(event) => patch("closeRatePct", Number(event.target.value))} />
      </label>
      <label>
        <span>Status</span>
        <select value={draft.status} onChange={(event) => patch("status", event.target.value as DemoProfile["status"])}>
          <option value="draft">Draft</option>
          <option value="ready">Ready</option>
          <option value="archived">Archived</option>
        </select>
      </label>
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
