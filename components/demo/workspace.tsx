"use client"

import Link from "next/link"
import { useState, useTransition } from "react"
import { DemoQr } from "@/components/receptionist-portal/demo-qr"
import { activateDialIn, archiveDemo, deleteDemo, duplicateDemo, putOnDemoLine, resetDemo, revokeOwnerLink, saveDemo, shareOwnerLink } from "@/app/demo/actions"
import { AI_RECORDING_DISCLOSURE } from "@/lib/demo/disclosure"
import { shopGreeting } from "@/lib/demo/brief"
import { fixtureLiveCall } from "@/lib/demo/fixture"
import { formatHours } from "@/lib/demo/hours"
import { lineStateLabel, type LineState } from "@/lib/demo/line"
import { displayPhone } from "@/lib/demo/phones"
import { formatCallTime, ownerFeed } from "@/lib/demo/sample-data"
import { demoVoices, type DemoProfile } from "@/lib/demo/schema"
import { Initials } from "./initials"
import { LinePreview, ShopFields } from "./shop-fields"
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
  line,
  slug,
  ownerAccess,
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
  line: LineState
  slug: string | null
  ownerAccess: { expiresAt: string; revokedAt: string | null } | null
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
  const [onLine, setOnLine] = useState(line === "live" || dialInActive)
  const [confirmLine, setConfirmLine] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [shared, setShared] = useState<{ code: string; path: string; expiresAt: string } | null>(null)
  const [accessOn, setAccessOn] = useState(Boolean(ownerAccess && !ownerAccess.revokedAt && Date.parse(ownerAccess.expiresAt) > Date.parse(nowIso)))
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

  return (
    <>
      <div className="dp-pagehead">
        <div className="dp-ident">
          <Initials name={draft.businessName} color={draft.brandColor} size={28} />
          <div>
            <h1>{draft.businessName}</h1>
            <p className="dp-status">
              <i className="dp-dot" data-tone={line === "live" ? "ok" : line === "paused" ? "wait" : "idle"} aria-hidden="true" />
              {lineStateLabel(line)}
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
              <button type="button" role="menuitem" disabled={pending} onClick={() => setConfirmDelete(true)}>Delete</button>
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
                <ShopFields draft={draft} industries={industries} patch={patch} />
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
          <LinePreview draft={draft} />
          <section>
            <h2>Demo line</h2>
            {number ? <p className="dp-mono dp-phone">{displayPhone(number)}</p> : null}
            <p>
              {line === "live"
                ? "This shop is on the demo line."
                : line === "paused"
                  ? "Sam is paused. Callers hear the Mountline demo line."
                  : line === "expired"
                    ? "This shop’s week on the line has ended."
                    : "One shop can be on the line at a time."}
              {dialInEnabled ? "" : " Phone routing stays on the default until dial-in is turned on."}
            </p>
            {onLine && sessionId ? (
              <button
                type="button"
                className="dp-btn-line"
                disabled={pending}
                onClick={() => startTransition(async () => {
                  const result = await activateDialIn(sessionId, false)
                  if (!result.ok) setError(result.error)
                  else {
                    setOnLine(false)
                    setConfirmLine(false)
                  }
                })}
              >
                Take off the line
              </button>
            ) : confirmLine ? (
              <div className="dp-confirm" role="dialog" aria-labelledby="put-line-title">
                <h2 id="put-line-title">Put this shop on the demo line?</h2>
                <p>This replaces whoever is on it now. Callers hear {draft.spokenName || draft.businessName} until you pause Sam or the week ends.</p>
                <div className="dp-actions">
                  <button
                    type="button"
                    className="dp-btn"
                    disabled={pending}
                    onClick={() => startTransition(async () => {
                      const result = await putOnDemoLine(id)
                      if (!result.ok) setError(result.error)
                      else setOnLine(true)
                      setConfirmLine(false)
                    })}
                  >
                    Put on demo line
                  </button>
                  <button type="button" className="dp-btn-line" onClick={() => setConfirmLine(false)}>Cancel</button>
                </div>
              </div>
            ) : (
              <button type="button" className="dp-btn" disabled={pending} onClick={() => setConfirmLine(true)}>Put on demo line</button>
            )}
          </section>
          <section>
            <h2>Owner link</h2>
            {shared ? (
              <>
                <p>Shown once. It is not saved.</p>
                <p className="dp-mono">{shared.path}</p>
                <p className="dp-mono">{shared.code}</p>
              </>
            ) : accessOn && slug ? (
              <p>The link is on until {formatAccess(ownerAccess?.expiresAt)}. The code was shown when it was created.</p>
            ) : (
              <p>A link and a 6-digit code, good for 7 days.</p>
            )}
            <div className="dp-actions">
              <button
                type="button"
                className="dp-btn-line"
                disabled={pending}
                onClick={() => startTransition(async () => {
                  const result = await shareOwnerLink(id)
                  if (!result.ok) setError(result.error)
                  else {
                    setShared(result)
                    setAccessOn(true)
                  }
                })}
              >
                {accessOn ? "New code" : "Create link"}
              </button>
              {accessOn ? (
                <button
                  type="button"
                  className="dp-btn-line"
                  disabled={pending}
                  onClick={() => startTransition(async () => {
                    const result = await revokeOwnerLink(id)
                    if (!result.ok) setError(result.error)
                    else {
                      setAccessOn(false)
                      setShared(null)
                    }
                  })}
                >
                  Turn off
                </button>
              ) : null}
            </div>
          </section>
          <WebCall profileId={id} configured={callsConfigured} preview={previewLive ? fixtureLiveCall(initial).transcript : null} />
          {number === "+18176326909" ? <span className="dp-qr-tile"><DemoQr className="dp-qr" /></span> : null}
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
      {confirmDelete ? (
        <div className="dp-confirm dp-confirm-page" role="dialog" aria-labelledby="delete-title">
          <h2 id="delete-title">Delete {draft.businessName}?</h2>
          <p>This removes the shop, its calls, and the owner link.</p>
          <div className="dp-actions">
            <button type="button" className="dp-btn" disabled={pending} onClick={() => startTransition(() => { void deleteDemo(id) })}>Delete</button>
            <button type="button" className="dp-btn-line" onClick={() => setConfirmDelete(false)}>Cancel</button>
          </div>
        </div>
      ) : null}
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
        <p className="dp-lock">{shopGreeting(draft.spokenName || draft.businessName)}</p>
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

function formatAccess(iso: string | undefined) {
  if (!iso) return "the end of the week"
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return "the end of the week"
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(date)
}
