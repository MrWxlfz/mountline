"use client"

import { useState, useTransition } from "react"
import { saveOwnerReceptionist, setOwnerPause } from "@/app/o/actions"
import { AI_RECORDING_DISCLOSURE } from "@/lib/demo/disclosure"
import { hoursRows, shortDayLabels, type DayHours } from "@/lib/demo/hours"
import { afterHoursModes, type AfterHoursMode } from "@/lib/demo/owner-settings"
import { demoVoices, type DemoProfile } from "@/lib/demo/schema"
import { personalities, type PersonalityId } from "@/lib/receptionist/studio/personalities"

export type ReceptionistDraft = {
  greetingTail: string
  spokenName: string
  hours: DayHours[]
  faqs: { q: string; a: string }[]
  services: string[]
  personality: PersonalityId
  voiceId: DemoProfile["voiceId"]
  afterHours: AfterHoursMode
  transferNumber: string
  notifyEmail: string
  notifySummaries: boolean
}

const tones: { id: PersonalityId; label: string; blurb: string }[] = [
  { id: "warm", label: "Warm", blurb: personalities.warm.blurb },
  { id: "polished", label: "Polished", blurb: personalities.polished.blurb },
  { id: "casual", label: "Casual", blurb: personalities.casual.blurb },
]

const sections = [
  { id: "greeting", title: "Greeting", detail: "What Sam says when someone calls" },
  { id: "hours", title: "Hours", detail: "When the shop is open" },
  { id: "answers", title: "Answers", detail: "Questions Sam can answer" },
  { id: "services", title: "Services", detail: "What the shop does" },
  { id: "voice", title: "Voice and tone", detail: "How Sam sounds" },
  { id: "notify", title: "Notifications", detail: "Desk number and call summaries" },
] as const

type SectionId = (typeof sections)[number]["id"]

const sectionFields: Record<SectionId, (keyof ReceptionistDraft)[]> = {
  greeting: ["greetingTail", "spokenName"],
  hours: ["hours", "afterHours"],
  answers: ["faqs"],
  services: ["services"],
  voice: ["personality", "voiceId"],
  notify: ["transferNumber", "notifyEmail", "notifySummaries"],
}

export function SettingsPanel({ slug, initial, paused }: { slug: string; initial: ReceptionistDraft; paused: boolean }) {
  const [baseline, setBaseline] = useState(initial)
  const [draft, setDraft] = useState(initial)
  const [section, setSection] = useState<SectionId | null>(null)
  const [moved, setMoved] = useState(false)
  const [isPaused, setIsPaused] = useState(paused)
  const [confirm, setConfirm] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pauseError, setPauseError] = useState<string | null>(null)
  const [savedId, setSavedId] = useState<SectionId | null>(null)
  const [pending, startTransition] = useTransition()
  const deskSection = section ?? "greeting"

  function patch<K extends keyof ReceptionistDraft>(key: K, value: ReceptionistDraft[K]) {
    setSavedId(null)
    setDraft((current) => ({ ...current, [key]: value }))
  }

  function dirty(id: SectionId) {
    return JSON.stringify(sectionFields[id].map((key) => draft[key])) !== JSON.stringify(sectionFields[id].map((key) => baseline[key]))
  }

  function open(id: SectionId) {
    setMoved(true)
    setError(null)
    setSection(id)
    window.scrollTo(0, 0)
  }

  function back() {
    setError(null)
    setSection(null)
    window.scrollTo(0, 0)
  }

  function save(id: SectionId) {
    setError(null)
    const next: ReceptionistDraft = { ...baseline, ...pick(draft, id) }
    if (id === "services") next.services = next.services.map((item) => item.trim()).filter(Boolean)
    if (id === "answers") next.faqs = next.faqs.map((item) => ({ q: item.q.trim(), a: item.a.trim() })).filter((item) => item.q && item.a)
    startTransition(async () => {
      const result = await saveOwnerReceptionist(slug, next)
      if (!result.ok) {
        setError(result.error)
        return
      }
      setBaseline(next)
      setDraft((current) => ({ ...current, ...pick(next, id) }))
      setSavedId(id)
    })
  }

  function applyPause() {
    setConfirm(false)
    setPauseError(null)
    startTransition(async () => {
      const result = await setOwnerPause(slug, !isPaused)
      if (!result.ok) {
        setPauseError(result.error)
        return
      }
      setIsPaused(result.paused)
    })
  }

  return (
    <div className="own-sam">
      <div className="own-sam-phone">
        {section ? (
          <div key={section} className="own-sam-pane" data-sam={section}>
            <button type="button" className="own-back" aria-label="Back" onClick={back}>Sam</button>
            <p className="own-kicker">Receptionist</p>
            <h1>{titleOf(section)}</h1>
            <p className="own-muted">{detailOf(section)}</p>
            <SectionBody id={section} draft={draft} patch={patch} />
            <SectionSave id={section} dirty={dirty(section)} pending={pending} saved={savedId === section} error={error} onSave={() => save(section)} />
          </div>
        ) : (
          <div className="own-sam-list" data-back={moved ? "true" : "false"} data-sam="list">
            <p className="own-kicker">Receptionist</p>
            <h1>Sam</h1>
            <p className="own-muted">Changes here are what the next call to the demo line hears.</p>
            <PauseBlock paused={isPaused} pending={pending} onAsk={() => setConfirm(true)} />
            {pauseError ? <p className="own-error">{pauseError}</p> : null}
            <SectionList draft={draft} dirty={dirty} onOpen={open} />
          </div>
        )}
      </div>

      <div className="own-sam-desk">
        <p className="own-kicker">Receptionist</p>
        <h1>Sam</h1>
        <p className="own-muted">Changes here are what the next call to the demo line hears.</p>
        <PauseBlock paused={isPaused} pending={pending} onAsk={() => setConfirm(true)} />
        {pauseError ? <p className="own-error">{pauseError}</p> : null}
        <div className="own-sam-split">
          <nav className="own-sam-nav" aria-label="Receptionist settings">
            {sections.map((item) => (
              <button key={item.id} type="button" data-on={deskSection === item.id} aria-current={deskSection === item.id ? "true" : undefined} onClick={() => open(item.id)}>
                <span>{item.title}</span>
                {dirty(item.id) ? <small>Unsaved</small> : null}
              </button>
            ))}
          </nav>
          <div key={deskSection} className="own-sam-focus" data-sam={deskSection}>
            <h2 className="own-sam-title">{titleOf(deskSection)}</h2>
            <p className="own-muted">{detailOf(deskSection)}</p>
            <SectionBody id={deskSection} draft={draft} patch={patch} />
            <SectionSave id={deskSection} dirty={dirty(deskSection)} pending={pending} saved={savedId === deskSection} error={error} onSave={() => save(deskSection)} />
          </div>
        </div>
      </div>

      {confirm ? (
        <div className="own-sheet-back" onClick={() => setConfirm(false)}>
          <div className="own-sheet" role="alertdialog" aria-labelledby="pause-title" onClick={(event) => event.stopPropagation()}>
            <div className="own-grab" aria-hidden="true" />
            <p id="pause-title">{isPaused ? "Turn Sam back on?" : "Pause Sam?"}</p>
            <p>{isPaused ? "Callers will hear this shop again." : "Callers will hear the Mountline demo line."}</p>
            <button type="button" className="own-sheet-go" disabled={pending} onClick={applyPause}>{isPaused ? "Turn Sam back on" : "Pause Sam"}</button>
            <button type="button" className="own-sheet-cancel" onClick={() => setConfirm(false)}>Cancel</button>
          </div>
        </div>
      ) : null}
    </div>
  )
}

function PauseBlock({ paused, pending, onAsk }: { paused: boolean; pending: boolean; onAsk: () => void }) {
  return (
    <section className="own-pause">
      <div>
        <p>{paused ? "Sam is paused" : "Sam is answering"}</p>
        <p className="own-muted">On a real trial, you just turn off call forwarding.</p>
      </div>
      <button
        type="button"
        className="own-switch"
        role="switch"
        aria-checked={!paused}
        aria-label={paused ? "Sam is paused" : "Sam is answering"}
        disabled={pending}
        onClick={onAsk}
      >
        <i />
      </button>
    </section>
  )
}

function SectionList({
  draft,
  dirty,
  onOpen,
}: {
  draft: ReceptionistDraft
  dirty: (id: SectionId) => boolean
  onOpen: (id: SectionId) => void
}) {
  return (
    <div className="own-sam-group">
      {sections.map((item) => (
        <button key={item.id} type="button" className="own-sam-row" onClick={() => onOpen(item.id)}>
          <span>
            <strong>{item.title}</strong>
            <small>{summaryOf(item.id, draft)}</small>
          </span>
          {dirty(item.id) ? <em>Unsaved</em> : null}
          <Chevron />
        </button>
      ))}
    </div>
  )
}

function SectionBody({
  id,
  draft,
  patch,
}: {
  id: SectionId
  draft: ReceptionistDraft
  patch: <K extends keyof ReceptionistDraft>(key: K, value: ReceptionistDraft[K]) => void
}) {
  if (id === "greeting") {
    return (
      <>
        <p className="own-lead-line">{AI_RECORDING_DISCLOSURE}</p>
        <textarea className="ml-area" maxLength={200} value={draft.greetingTail} aria-label="Greeting" onChange={(event) => patch("greetingTail", event.target.value)} />
        <p className="own-muted">Sam says the line above first, then this.</p>
        <p className="own-field-label">Name Sam says</p>
        <input className="ml-field" maxLength={80} value={draft.spokenName} aria-label="Spoken name" onChange={(event) => patch("spokenName", event.target.value)} />
      </>
    )
  }
  if (id === "hours") {
    return (
      <>
        <div className="own-hours-edit">
          {draft.hours.map((row) => (
            <HoursRow key={row.day} row={row} onChange={(next) => patch("hours", draft.hours.map((item) => item.day === row.day ? next : item))} />
          ))}
        </div>
        <p className="own-field-label">After hours</p>
        {afterHoursModes.map((mode) => (
          <button key={mode} type="button" className="own-choice" data-on={draft.afterHours === mode} onClick={() => patch("afterHours", mode)}>
            <span>{mode === "take_message" ? "Take a message" : "Say you’re closed, then take a message"}</span>
          </button>
        ))}
      </>
    )
  }
  if (id === "answers") {
    return (
      <div className="own-stack">
        {draft.faqs.map((faq, index) => (
          <div key={index} className="own-stack">
            <input className="ml-field" maxLength={160} value={faq.q} aria-label={`Question ${index + 1}`} placeholder="Question" onChange={(event) => patch("faqs", draft.faqs.map((item, at) => at === index ? { ...item, q: event.target.value } : item))} />
            <textarea className="ml-area" maxLength={400} value={faq.a} aria-label={`Answer ${index + 1}`} placeholder="Answer" onChange={(event) => patch("faqs", draft.faqs.map((item, at) => at === index ? { ...item, a: event.target.value } : item))} />
            <button type="button" className="own-textbtn" onClick={() => patch("faqs", draft.faqs.filter((_, at) => at !== index))}>Remove</button>
          </div>
        ))}
        {draft.faqs.length < 12 ? (
          <button type="button" className="own-textbtn" onClick={() => patch("faqs", [...draft.faqs, { q: "", a: "" }])}>Add a question</button>
        ) : null}
      </div>
    )
  }
  if (id === "services") {
    return (
      <div className="own-stack">
        {draft.services.map((service, index) => (
          <div key={index} className="own-inline">
            <input className="ml-field" maxLength={80} value={service} aria-label={`Service ${index + 1}`} onChange={(event) => patch("services", draft.services.map((item, at) => at === index ? event.target.value : item))} />
            <button type="button" className="own-textbtn" onClick={() => patch("services", draft.services.filter((_, at) => at !== index))}>Remove</button>
          </div>
        ))}
        {draft.services.length < 12 ? (
          <button type="button" className="own-textbtn" onClick={() => patch("services", [...draft.services, ""])}>Add a service</button>
        ) : null}
      </div>
    )
  }
  if (id === "voice") {
    return (
      <>
        {tones.map((tone) => (
          <button key={tone.id} type="button" className="own-choice" data-on={draft.personality === tone.id} onClick={() => patch("personality", tone.id)}>
            <span>{tone.label}</span>
            <small>{tone.blurb}</small>
          </button>
        ))}
        <p className="own-field-label">Voice</p>
        {demoVoices.map((voice) => (
          <button key={voice.id} type="button" className="own-choice" data-on={draft.voiceId === voice.id} onClick={() => patch("voiceId", voice.id)}>
            <span>{voice.label}</span>
          </button>
        ))}
        <p className="own-muted">The next call on the demo line uses this voice. Sam still doesn’t book, quote prices, or text.</p>
      </>
    )
  }
  return (
    <>
      <p className="own-field-label">Desk number</p>
      <input className="ml-field" inputMode="tel" maxLength={20} value={draft.transferNumber} aria-label="Desk number" placeholder="Optional" onChange={(event) => patch("transferNumber", event.target.value)} />
      <p className="own-muted">Saved for this shop. On this demo line Sam takes a message instead of placing the transfer.</p>
      <p className="own-field-label">Call summaries</p>
      <label className="own-check">
        <input type="checkbox" checked={draft.notifySummaries} onChange={(event) => patch("notifySummaries", event.target.checked)} />
        Email me when Sam finishes a call
      </label>
      <input className="ml-field" type="email" maxLength={120} value={draft.notifyEmail} aria-label="Email" placeholder="you@shop.com" onChange={(event) => patch("notifyEmail", event.target.value)} />
      <p className="own-muted">Saved for this demo. Summaries stay in the app.</p>
    </>
  )
}

function SectionSave({
  id,
  dirty,
  pending,
  saved,
  error,
  onSave,
}: {
  id: SectionId
  dirty: boolean
  pending: boolean
  saved: boolean
  error: string | null
  onSave: () => void
}) {
  return (
    <div className="own-sam-save">
      {error ? <p className="own-error">{error}</p> : null}
      {dirty ? <p className="own-muted">Unsaved changes</p> : null}
      {saved && !dirty ? <p className="own-muted">Saved. The next call uses this.</p> : null}
      <button type="button" className="own-save" data-section={id} disabled={pending || !dirty} onClick={onSave}>
        {pending ? "Saving…" : saved && !dirty ? "Saved" : "Save"}
      </button>
    </div>
  )
}

function HoursRow({ row, onChange }: { row: DayHours; onChange: (next: DayHours) => void }) {
  return (
    <div className="own-hours-day">
      <span>{shortDayLabels[row.day]}</span>
      {row.closed ? (
        <button type="button" className="own-textbtn" onClick={() => onChange({ ...row, closed: false })}>Closed</button>
      ) : (
        <span className="own-hours-times">
          <input className="ml-field" type="time" value={row.open} aria-label={`${shortDayLabels[row.day]} opens`} onChange={(event) => onChange({ ...row, open: event.target.value })} />
          <input className="ml-field" type="time" value={row.close} aria-label={`${shortDayLabels[row.day]} closes`} onChange={(event) => onChange({ ...row, close: event.target.value })} />
          <button type="button" className="own-textbtn" onClick={() => onChange({ ...row, closed: true })}>Close</button>
        </span>
      )}
    </div>
  )
}

function Chevron() {
  return (
    <svg className="own-sam-chevron" width="8" height="14" viewBox="0 0 8 14" fill="none" aria-hidden="true">
      <path d="M1 1.5 6.5 7 1 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function pick(draft: ReceptionistDraft, id: SectionId): Partial<ReceptionistDraft> {
  const next: Partial<ReceptionistDraft> = {}
  for (const key of sectionFields[id]) {
    Object.assign(next, { [key]: draft[key] })
  }
  return next
}

function titleOf(id: SectionId) {
  return sections.find((item) => item.id === id)?.title ?? ""
}

function detailOf(id: SectionId) {
  return sections.find((item) => item.id === id)?.detail ?? ""
}

function summaryOf(id: SectionId, draft: ReceptionistDraft) {
  if (id === "greeting") return draft.spokenName || "Greeting"
  if (id === "hours") {
    const row = hoursRows(draft.hours)[0]
    return row ? `${row.label} ${row.value}` : "Hours"
  }
  if (id === "answers") return draft.faqs.length === 1 ? "1 question" : `${draft.faqs.length} questions`
  if (id === "services") return draft.services.filter(Boolean)[0] || "None yet"
  if (id === "voice") {
    const voice = demoVoices.find((item) => item.id === draft.voiceId)?.label ?? "Voice"
    const tone = tones.find((item) => item.id === draft.personality)?.label ?? ""
    return tone ? `${voice} · ${tone}` : voice
  }
  if (draft.notifyEmail) return draft.notifyEmail
  if (draft.transferNumber) return draft.transferNumber
  return "Desk number and email"
}
