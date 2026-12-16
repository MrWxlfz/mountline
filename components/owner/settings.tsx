"use client"

import { useState, useTransition } from "react"
import { saveOwnerReceptionist, setOwnerPause } from "@/app/o/actions"
import { OwnerSection } from "@/components/owner/section"
import { AI_RECORDING_DISCLOSURE } from "@/lib/demo/disclosure"
import { shortDayLabels, type DayHours } from "@/lib/demo/hours"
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

export function SettingsPanel({ slug, initial, paused }: { slug: string; initial: ReceptionistDraft; paused: boolean }) {
  const [draft, setDraft] = useState(initial)
  const [isPaused, setIsPaused] = useState(paused)
  const [confirm, setConfirm] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [pending, startTransition] = useTransition()

  function patch<K extends keyof ReceptionistDraft>(key: K, value: ReceptionistDraft[K]) {
    setSaved(false)
    setDraft((current) => ({ ...current, [key]: value }))
  }

  function save() {
    setError(null)
    startTransition(async () => {
      const result = await saveOwnerReceptionist(slug, {
        ...draft,
        services: draft.services.map((item) => item.trim()).filter(Boolean),
        faqs: draft.faqs.map((item) => ({ q: item.q.trim(), a: item.a.trim() })).filter((item) => item.q && item.a),
      })
      if (!result.ok) {
        setError(result.error)
        return
      }
      setSaved(true)
    })
  }

  function applyPause() {
    setConfirm(false)
    setError(null)
    startTransition(async () => {
      const result = await setOwnerPause(slug, !isPaused)
      if (!result.ok) {
        setError(result.error)
        return
      }
      setIsPaused(result.paused)
    })
  }

  return (
    <>
      <p className="own-kicker">Receptionist</p>
      <h1>Sam</h1>
      <p className="own-muted">Changes here are what the next call to the demo line hears.</p>

      <section className="own-pause">
        <div>
          <p>{isPaused ? "Sam is paused" : "Sam is answering"}</p>
          <p className="own-muted">On a real trial, you just turn off call forwarding.</p>
        </div>
        <button
          type="button"
          className="own-switch"
          role="switch"
          aria-checked={!isPaused}
          aria-label={isPaused ? "Sam is paused" : "Sam is answering"}
          disabled={pending}
          onClick={() => setConfirm(true)}
        >
          <i />
        </button>
      </section>

      <OwnerSection title="Greeting">
        <p className="own-muted">{AI_RECORDING_DISCLOSURE}</p>
        <textarea className="ml-area" maxLength={200} value={draft.greetingTail} aria-label="Greeting" onChange={(event) => patch("greetingTail", event.target.value)} />
        <p className="own-muted">Sam says the line above first, then this.</p>
      </OwnerSection>

      <OwnerSection title="Name Sam says">
        <input className="ml-field" maxLength={80} value={draft.spokenName} aria-label="Spoken name" onChange={(event) => patch("spokenName", event.target.value)} />
      </OwnerSection>

      <OwnerSection title="Hours">
        <div className="own-hours-edit">
          {draft.hours.map((row) => (
            <HoursRow key={row.day} row={row} onChange={(next) => patch("hours", draft.hours.map((item) => item.day === row.day ? next : item))} />
          ))}
        </div>
      </OwnerSection>

      <OwnerSection title="After hours">
        {afterHoursModes.map((mode) => (
          <button key={mode} type="button" className="own-choice" data-on={draft.afterHours === mode} onClick={() => patch("afterHours", mode)}>
            <span>{mode === "take_message" ? "Take a message" : "Say you’re closed, then take a message"}</span>
          </button>
        ))}
      </OwnerSection>

      <OwnerSection title="Questions Sam can answer">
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
      </OwnerSection>

      <OwnerSection title="Services">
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
      </OwnerSection>

      <OwnerSection title="Desk number">
        <input className="ml-field" inputMode="tel" maxLength={20} value={draft.transferNumber} aria-label="Desk number" placeholder="Optional" onChange={(event) => patch("transferNumber", event.target.value)} />
        <p className="own-muted">Saved for this shop. On this demo line Sam takes a message instead of placing the transfer.</p>
      </OwnerSection>

      <OwnerSection title="Tone">
        {tones.map((tone) => (
          <button key={tone.id} type="button" className="own-choice" data-on={draft.personality === tone.id} onClick={() => patch("personality", tone.id)}>
            <span>{tone.label}</span>
            <small>{tone.blurb}</small>
          </button>
        ))}
        <p className="own-muted">Sam still doesn’t book, quote prices, or text.</p>
      </OwnerSection>

      <OwnerSection title="Voice">
        {demoVoices.map((voice) => (
          <button key={voice.id} type="button" className="own-choice" data-on={draft.voiceId === voice.id} onClick={() => patch("voiceId", voice.id)}>
            <span>{voice.label}</span>
          </button>
        ))}
        <p className="own-muted">The next call on the demo line uses this voice.</p>
      </OwnerSection>

      <OwnerSection title="Call summaries">
        <label className="own-check">
          <input type="checkbox" checked={draft.notifySummaries} onChange={(event) => patch("notifySummaries", event.target.checked)} />
          Email me when Sam finishes a call
        </label>
        <input className="ml-field" type="email" maxLength={120} value={draft.notifyEmail} aria-label="Email" placeholder="you@shop.com" onChange={(event) => patch("notifyEmail", event.target.value)} />
        <p className="own-muted">Saved for this demo. Summaries stay in the app.</p>
      </OwnerSection>

      {error ? <p className="own-error">{error}</p> : null}
      {saved ? <p className="own-muted">Saved. The next call uses this.</p> : null}
      <button type="button" className="own-save" disabled={pending} onClick={save}>{pending ? "Saving…" : "Save"}</button>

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
    </>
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
