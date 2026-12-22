"use client"

import { AudioLines, CalendarClock, ChevronRight, ListChecks, MessageCircleQuestion, PhoneForwarded } from "lucide-react"
import { useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { saveOwnerReceptionist, setOwnerPause } from "@/app/o/actions"
import { appCopy } from "@/content/app"
import { AI_RECORDING_DISCLOSURE } from "@/lib/demo/disclosure"
import { shortDayLabels, type DayHours } from "@/lib/demo/hours"
import type { OwnerView } from "@/lib/demo/owner-view"
import type { ReceptionSection } from "@/lib/demo/reception-sections"
import { demoVoices } from "@/lib/demo/schema"
import { personalities, type PersonalityId } from "@/lib/receptionist/studio/personalities"
import { Button } from "@/components/system/button"
import { Field, Input, Textarea } from "@/components/system/field"
import { Switch } from "@/components/system/choice"
import { ConfirmDialog } from "@/components/system/overlay"
import { StatusDot } from "@/components/system/feedback"

export function ReceptionistHome({ view }: { view: OwnerView }) {
  const router = useRouter()
  const [paused, setPaused] = useState(view.paused)
  const [confirm, setConfirm] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, start] = useTransition()
  const blocked = !paused && (view.presence.state === "off" || view.presence.state === "unset")
  const answering = !paused && !blocked
  const switchLabel = answering ? appCopy.answering : paused ? appCopy.switchPaused : appCopy.switchOff
  const rows = [
    [appCopy.greeting, view.settings.greetingTail, "greeting"],
    [appCopy.hours, view.hoursLabel, "hours"],
    [appCopy.answers, view.answersLabel, "answers"],
    [appCopy.services, view.servicesLabel, "services"],
    [appCopy.handling, `${view.afterHoursLabel}. ${view.transferLabel}. ${view.voiceLabel}`, "handling"],
  ] as const

  const icons = [AudioLines, CalendarClock, MessageCircleQuestion, ListChecks]

  function turn(next: boolean) {
    setError(null)
    start(async () => {
      const result = await setOwnerPause(view.slug, next).catch(() => ({ ok: false as const, error: appCopy.couldntSave }))
      if (!result.ok) {
        setError(result.error)
        return
      }
      setPaused(next)
      setConfirm(false)
      router.refresh()
    })
  }

  return (
    <>
      <header className="app-title">
        <h1 className="t-title-1">{appCopy.tabs.receptionist}</h1>
        <p className="t-callout tone-secondary">{appCopy.receptionistLead}</p>
      </header>
      <section className="group">
        <div className="list">
          <div className="list-main">
            <StatusDot state={paused ? "paused" : view.presence.state === "answering" || view.presence.state === "call" ? "live" : view.presence.state === "off" ? "off" : view.presence.state === "paused" ? "paused" : "unset"} label={paused ? "Sam is paused" : view.presence.label} />
            <Switch label={switchLabel} checked={answering} disabled={pending || blocked} onCheckedChange={(on) => (on ? turn(false) : setConfirm(true))} />
          </div>
        </div>
        {blocked ? <p className="list-footer t-footnote tone-secondary">{view.presence.detail}</p> : null}
        {error ? <p className="t-footnote tone-danger" role="alert">{error}</p> : null}
      </section>
      <section className="group">
        <h2 className="t-footnote group-label">{appCopy.whatCallersHear}</h2>
        <div className="list">
          {rows.slice(0, 4).map(([title, detail, id], index) => {
            const Icon = icons[index]
            return (
            <Link key={id} className="list-row" href={`/o/${view.slug}/receptionist/${id}`}>
              <span className="settingIcon"><Icon size={19} /></span>
              <span className="list-main">
                <span className="t-headline">{title}</span>
                <span className="t-callout tone-secondary">{detail}</span>
              </span>
              <ChevronRight className="settingArrow" size={17} />
            </Link>
            )})}
        </div>
      </section>
      <section className="group">
        <h2 className="t-footnote group-label">{appCopy.howSamHandles}</h2>
        <div className="list">
          <Link className="list-row" href={`/o/${view.slug}/receptionist/handling`}>
            <span className="settingIcon"><PhoneForwarded size={19} /></span>
            <span className="list-main">
              <span className="t-headline">{appCopy.handling}</span>
              <span className="t-callout tone-secondary">{rows[4][1]}</span>
            </span>
            <ChevronRight className="settingArrow" size={17} />
          </Link>
        </div>
        <p className="list-footer t-footnote tone-secondary wrap-pretty">{appCopy.capability}</p>
      </section>
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title={appCopy.pauseTitle}
        body={appCopy.pauseBody.replace("{shop}", view.shop)}
        confirmLabel={appCopy.pause}
        onConfirm={() => turn(true)}
        pending={pending}
      />
    </>
  )
}

export function ReceptionEditor({ view, section }: { view: OwnerView; section: ReceptionSection }) {
  const router = useRouter()
  const [draft, setDraft] = useState(view.settings)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [pending, start] = useTransition()
  const dirty = JSON.stringify(draft) !== JSON.stringify(view.settings)

  function save() {
    setError(null)
    start(async () => {
      const result = await saveOwnerReceptionist(view.slug, draft, view.revision).catch(() => ({ ok: false as const, error: appCopy.couldntSave }))
      if (!result.ok) {
        setError(result.error ?? appCopy.couldntSave)
        return
      }
      setSaved(true)
      router.refresh()
    })
  }

  return (
    <>
      <header className="app-title">
        <Link className="t-label" href={`/o/${view.slug}/receptionist`}>{appCopy.tabs.receptionist}</Link>
        <h1 className="t-title-1">{titleFor(section)}</h1>
      </header>
      {section === "greeting" ? (
        <div className="form-grid">
          <p className="t-callout tone-secondary">{appCopy.greetingFixed}</p>
          <p className="t-body">{AI_RECORDING_DISCLOSURE}</p>
          <Field label="After that" htmlFor="greeting">
            <Textarea id="greeting" value={draft.greetingTail} onChange={(event) => setDraft({ ...draft, greetingTail: event.target.value })} />
          </Field>
        </div>
      ) : null}
      {section === "hours" ? (
        <div className="list">
          {draft.hours.map((row, index) => (
            <div className="hours-day" key={row.day}>
              <span className="t-headline">{shortDayLabels[row.day]}</span>
              <label className="check">
                <input type="checkbox" checked={row.closed} onChange={(event) => setHour(index, { closed: event.target.checked })} />
                <span className="t-label">Closed</span>
              </label>
              <span className="hours-times">
                <Input aria-label={`${shortDayLabels[row.day]} opens`} type="time" value={row.open} disabled={row.closed} onChange={(event) => setHour(index, { open: event.target.value })} />
                <Input aria-label={`${shortDayLabels[row.day]} closes`} type="time" value={row.close} disabled={row.closed} onChange={(event) => setHour(index, { close: event.target.value })} />
              </span>
            </div>
          ))}
        </div>
      ) : null}
      {section === "answers" ? (
        <div className="form-grid">
          {draft.faqs.map((item, index) => (
            <div className="form-grid" key={index}>
              <Field label="Question" htmlFor={`q-${index}`}>
                <Input id={`q-${index}`} value={item.q} onChange={(event) => setFaq(index, { q: event.target.value })} />
              </Field>
              <Field label="Answer" htmlFor={`a-${index}`}>
                <Textarea id={`a-${index}`} value={item.a} onChange={(event) => setFaq(index, { a: event.target.value })} />
              </Field>
              <Button variant="danger" onClick={() => setDraft({ ...draft, faqs: draft.faqs.filter((_, itemIndex) => itemIndex !== index) })}>{appCopy.delete}</Button>
            </div>
          ))}
          <Button variant="secondary" onClick={() => setDraft({ ...draft, faqs: [...draft.faqs, { q: "", a: "" }] })}>{appCopy.addQuestion}</Button>
        </div>
      ) : null}
      {section === "services" ? (
        <div className="form-grid">
          {draft.services.map((service, index) => (
            <Field key={index} label={`Service ${index + 1}`} htmlFor={`s-${index}`}>
              <Input id={`s-${index}`} value={service} onChange={(event) => {
                const services = [...draft.services]
                services[index] = event.target.value
                setDraft({ ...draft, services })
              }} />
            </Field>
          ))}
          <Button variant="secondary" onClick={() => setDraft({ ...draft, services: [...draft.services, ""] })}>{appCopy.addService}</Button>
        </div>
      ) : null}
      {section === "handling" ? (
        <div className="form-grid">
          <Field label="After hours" htmlFor="after">
            <select id="after" className="select" value={draft.afterHours} onChange={(event) => setDraft({ ...draft, afterHours: event.target.value === "say_closed" ? "say_closed" : "take_message" })}>
              <option value="take_message">Take a message</option>
              <option value="say_closed">Say you are closed, then take a message</option>
            </select>
          </Field>
          <Field label="Transfer number" hint="10 digits, or leave it blank." htmlFor="transfer">
            <Input id="transfer" inputMode="tel" autoComplete="tel" value={draft.transferNumber} onChange={(event) => setDraft({ ...draft, transferNumber: event.target.value })} />
          </Field>
          <Field label="Voice" htmlFor="voice">
            <select id="voice" className="select" value={draft.voiceId} onChange={(event) => setDraft({ ...draft, voiceId: event.target.value as typeof draft.voiceId })}>
              {demoVoices.map((voice) => <option key={voice.id} value={voice.id}>{voice.label}</option>)}
            </select>
          </Field>
          <Field label="Tone" htmlFor="tone">
            <select id="tone" className="select" value={draft.personality} onChange={(event) => setDraft({ ...draft, personality: event.target.value as PersonalityId })}>
              {(Object.keys(personalities) as PersonalityId[]).map((id) => <option key={id} value={id}>{personalities[id].label}</option>)}
            </select>
          </Field>
        </div>
      ) : null}
      {error ? <p className="t-footnote tone-danger" role="alert">{error}</p> : null}
      <p className="t-footnote tone-secondary" role="status">{dirty ? "" : saved ? appCopy.saved : appCopy.makeChange}</p>
      <Button variant="primary" disabled={!dirty} loading={pending} onClick={save}>{pending ? appCopy.saving : appCopy.save}</Button>
    </>
  )

  function setHour(index: number, patch: Partial<DayHours>) {
    const hours = draft.hours.map((row, rowIndex) => rowIndex === index ? { ...row, ...patch } : row)
    setDraft({ ...draft, hours })
    setSaved(false)
  }

  function setFaq(index: number, patch: Partial<{ q: string; a: string }>) {
    const faqs = draft.faqs.map((row, rowIndex) => rowIndex === index ? { ...row, ...patch } : row)
    setDraft({ ...draft, faqs })
    setSaved(false)
  }
}

function titleFor(section: ReceptionSection) {
  if (section === "greeting") return appCopy.greeting
  if (section === "hours") return appCopy.hours
  if (section === "answers") return appCopy.answers
  if (section === "services") return appCopy.services
  return appCopy.handling
}
