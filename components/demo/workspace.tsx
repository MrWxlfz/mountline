"use client"

import Link from "next/link"
import { useState, useTransition } from "react"
import { Confirm } from "./confirm"
import { DemoQr } from "@/components/receptionist-portal/demo-qr"
import { activateDialIn, archiveDemo, deleteDemo, duplicateDemo, putOnDemoLine, resetDemo, saveDemo } from "@/app/demo/actions"
import { AI_RECORDING_DISCLOSURE } from "@/lib/demo/disclosure"
import { fixtureLiveCall } from "@/lib/demo/fixture"
import { formatHours } from "@/lib/demo/hours"
import { lineStateLabel, type LineState } from "@/lib/demo/line"
import { displayPhone } from "@/lib/demo/phones"
import { formatCallTime, ownerFeed } from "@/lib/demo/sample-data"
import { demoVoices, type DemoProfile } from "@/lib/demo/schema"
import { Initials } from "./initials"
import { LinePreview, ShopFields } from "./shop-fields"
import { DemoTabs, type DemoTab } from "./tabs"
import { OwnerShare } from "./owner-share"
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
  notes = [],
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
  ownerAccess: { expiresAt: string; revokedAt: string | null; hasInvite?: boolean } | null
  number: string | null
  callsConfigured: boolean
  initialTab?: Tab
  previewLive?: boolean
  calls?: {
    id: string
    status: string
    durationMs: number | null
    startedAt: string | null
    callerLast4: string | null
    summary: string | null
    transcript: { role: string; text: string }[]
    extracted: { label: string; value: string }[]
  }[]
  notes?: { id: string; message: string; createdAt: string }[]
  nowIso: string
}) {
  const [draft, setDraft] = useState(initial)
  const [tab, setTab] = useState<Tab>(initialTab)
  const [saved, setSaved] = useState(initial)
  const dirty = JSON.stringify(draft)!==JSON.stringify(saved)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const onLine = line === "live" || dialInActive
  const [confirmLine, setConfirmLine] = useState(false)
  const [confirm, ask] = useState<"Delete" | "Archive" | "Reset" | null>(null)
  function run(action: typeof deleteDemo) {
    setError(null)
    startTransition(async () => {
      const result = await action(id)
      if (result && !result.ok) { ask(null); setError(result.error) }
    })
  }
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
      setSaved(result.profile)
      setNotice("Saved to this demo. These settings are separate from the Retell agent configuration.")
    })
  }

  return (
    <>
      <div className="dp-pagehead">
        <div className="dp-ident">
          <Initials name={draft.businessName} color={draft.brandColor} size={40} />
          <div>
            <h1>{draft.businessName}</h1>
            <p className="dp-status">
              <i className="dp-dot" data-tone={dialInEnabled && line === "live" ? "ok" : line === "paused" ? "wait" : "idle"} aria-hidden="true" />
              {dialInEnabled ? lineStateLabel(line) : "Routing off"}
              <span className="dp-quiet">· {draft.city}</span>
            </p>
          </div>
        </div>
        <div className="dp-pagehead-actions">
          <Link href={`/demo/${id}/preview`} className="dp-btn-line">Preview workspace</Link>
          <details className="dp-menu">
            <summary className="dp-btn-line">More</summary>
            <div className="dp-menu-pop" role="menu">
              <button type="button" role="menuitem" disabled={pending} onClick={() => run(duplicateDemo)}>Duplicate</button>
              <button type="button" role="menuitem" disabled={pending} onClick={() => ask("Archive")}>Archive</button>
              <button type="button" role="menuitem" disabled={pending} onClick={() => ask("Delete")}>Delete</button>
            </div>
          </details>
        </div>
      </div>
      {draft.status==="archived" && <p className="dp-note">Archived demo. Duplicate it to start a new presentation.</p>}
      <DemoTabs id={id} active={tab} onSelect={setTab} />

      {dirty && <div className="mc-dirty" role="status"><span>Unsaved edits. Calls and previews use the saved profile.</span>
        <button type="button" className="dp-btn-line" disabled={pending} onClick={()=>{setDraft(saved);setError(null)}}>Discard edits</button>
        {tab==="overview"&&<button type="button" className="dp-btn" disabled={pending} onClick={save}>Save changes</button>}</div>}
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
              {error ? <p role="alert" className="dp-error">{error}</p> : null}
              {notice ? <p role="status" className="dp-help">{notice}</p> : null}
              <div className="dp-actions">
                <button type="button" className="dp-btn" disabled={pending || draft.status==="archived"} onClick={save}>{pending ? "Saving…" : "Save"}</button>
              </div>
            </section>
          )}
          {tab === "overview" && error ? <p role="alert" className="dp-error">{error}</p> : null}
        </div>

        <aside className="dp-run">
          <LinePreview draft={draft} />
          <section id="line">
            <h2>Shared demo line</h2>
            {number ? <p className="dp-mono dp-phone">{displayPhone(number)}</p> : null}
            <p>
              {!dialInEnabled ? "Routing is off. The saved assignment cannot answer calls." : line === "live"
                ? "This business is assigned to the shared line."
                : line === "paused"
                  ? "Sam is paused. Callers hear the Mountline demo line."
                  : line === "expired"
                    ? "This shop’s week on the line has ended."
                    : "One shop can be on the line at a time."}
            </p>
            {onLine && sessionId ? (
              <button
                type="button"
                className="dp-btn-line"
                disabled={pending}
                onClick={() => startTransition(async () => {
                  setError(null)
                  const result = await activateDialIn(sessionId, false)
                  if (!result.ok) setError(result.error)
                  else {
                    setConfirmLine(false)
                  }
                })}
              >
                Take off the line
              </button>
            ) : confirmLine ? (
              <div className="dp-confirm" role="dialog" aria-labelledby="put-line-title">
                <h2 id="put-line-title">Put this shop on the demo line?</h2>
                <p>This replaces the current assignment for up to seven days. Callers will hear the saved profile for {saved.spokenName || saved.businessName}.</p>
                <div className="dp-actions">
                  <button
                    type="button"
                    className="dp-btn"
                    disabled={pending}
                    onClick={() => startTransition(async () => {
                      setError(null)
                      const result = await putOnDemoLine(id)
                      if (!result.ok) setError(result.error)
                      setConfirmLine(false)
                    })}
                  >
                    Put on demo line
                  </button>
                  <button type="button" className="dp-btn-line" onClick={() => setConfirmLine(false)}>Cancel</button>
                </div>
              </div>
            ) : (
              <button type="button" className="dp-btn" disabled={dirty || pending || !dialInEnabled || draft.status === "archived"} onClick={() => setConfirmLine(true)}>Put on demo line</button>
            )}
          </section>
          {draft.status !== "archived" && <OwnerShare id={id} shop={draft.businessName} slug={slug} ownerAccess={ownerAccess} nowIso={nowIso} />}
          <section>
            <h2>Owner notes</h2>
            {notes.length === 0 ? <p>No notes yet.</p> : notes.map((note) => (
              <p key={note.id} className="dp-note-line"><span>{formatNote(note.createdAt)}</span>{note.message}</p>
            ))}
          </section>
          {draft.status!=="archived" && <WebCall profileId={id} configured={callsConfigured} preview={previewLive ? fixtureLiveCall(initial).transcript : null} />}
          {number === "+18176326909" ? <span className="dp-qr-tile"><DemoQr className="dp-qr" /></span> : null}
          <button
            type="button"
            className="dp-btn-line"
            disabled={pending}
            onClick={() => ask("Reset")}
          >
            Reset this demo
          </button>
        </aside>
      </div>
      {confirm && <Confirm title={`${confirm} ${initial.businessName}?`}
        description={confirm==="Delete" ? "Permanently remove this demo, its calls and owner access." : confirm==="Reset" ? "Clear this demo’s call history and end the current session." : "Remove this demo from the shared line and close its sessions."}
        action={confirm} pending={pending} cancel={()=>ask(null)}
        proceed={()=>run(confirm==="Delete"?deleteDemo:confirm==="Reset"?resetDemo:archiveDemo)} />}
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
  const recent = ownerFeed({ profile: draft, profileId, live: calls, now, liveOnly: true }).slice(0, 5)
  return (
    <>
    <section className="dp-card">
      <Setting title="Business" hint={industry}>
        <p>{draft.businessName}</p>
        <p>{draft.city}</p>
      </Setting>
      <Setting title="Status">
        <span className="dp-status">
          <i className="dp-dot" data-tone={"idle"} aria-hidden="true" />
          {statusLabel(draft.status)}
        </span>
      </Setting>
      <Setting title="Hours">
        <p>{formatHours(draft.hours)}</p>
      </Setting>
      <Setting title="Services">
        <p>{draft.services.join(" · ") || "No services listed"}</p>
      </Setting>
      <Setting title="Business knowledge">
        <p>{draft.faqs.length ? `${draft.faqs.length} saved answers` : "No saved answers"}</p>
      </Setting>
    </section>
    <section className="dp-recent" aria-label="Recent calls">
      <div className="dp-recent-head">
        <h2>Recent calls</h2>
        {recent.length ? <Link href={`/demo/calls?profile=${profileId}`}>View all calls</Link> : null}
      </div>
      {recent.length === 0 ? <p className="dp-quiet dp-recent-empty">No calls yet.</p> : (
        <div className="dp-calls" role="table">
          <div className="dp-chead" role="row">
            <span role="columnheader">Caller</span>
            <span role="columnheader">Reason</span>
            <span role="columnheader">Outcome</span>
            <span role="columnheader">Time</span>
          </div>
          {recent.map((call) => (
            <div key={call.id} className="dp-crow" role="row">
              <span role="cell" className="dp-caller">
                <i className="dp-dot" data-tone={call.outcome === "In progress" ? "ok" : call.urgency === "routine" ? "idle" : "wait"} aria-hidden="true" />
                <strong>{call.caller}</strong>
              </span>
              <span role="cell">{call.issue}</span>
              <span role="cell">{call.outcome}</span>
              <time role="cell" className="dp-mono" dateTime={call.at}>{formatCallTime(call.at, now, draft.timezone)}</time>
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
      <p className="dp-note">These are saved profile preferences. The shared demo line and browser calls use the standard greeting shown in the preview. Voice and prompt deployment are managed in Agent Studio.</p>
      <Setting title="Disclosure" hint="Sam identifies itself as AI and tells the caller the call is recorded.">
        <p className="dp-lock">{AI_RECORDING_DISCLOSURE}</p>
      </Setting>
      <Setting title="Preferred greeting after disclosure">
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

function formatNote(iso: string) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ""
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(date)
}
