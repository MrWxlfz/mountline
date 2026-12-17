"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { saveOwnerReceptionist, sendOwnerSupport, signOutOwner } from "@/app/o/actions"
import { appCopy } from "@/content/app"
import type { OwnerView } from "@/lib/demo/owner-view"
import { Appearance } from "@/components/mountline/appearance"
import { Button } from "@/components/system/button"
import { Field, Input } from "@/components/system/field"
import { Switch } from "@/components/system/choice"
import { ConfirmDialog } from "@/components/system/overlay"

export function SettingsHome({ view }: { view: OwnerView }) {
  const router = useRouter()
  const [email, setEmail] = useState(view.settings.notifyEmail)
  const [summaries, setSummaries] = useState(view.settings.notifySummaries)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [pending, start] = useTransition()
  const dirty = email !== view.settings.notifyEmail || summaries !== view.settings.notifySummaries

  function save() {
    setError(null)
    start(async () => {
      const result = await saveOwnerReceptionist(view.slug, { ...view.settings, notifyEmail: email, notifySummaries: summaries }, view.revision).catch(() => ({ ok: false as const, error: appCopy.couldntSave }))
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
        <h1 className="t-title-1">{appCopy.tabs.settings}</h1>
      </header>
      <section className="group preferenceMode">
        <h2 className="t-footnote group-label">{appCopy.appearance}</h2>
        <Appearance />
      </section>
      <section className="group">
        <h2 className="t-footnote group-label">{appCopy.business}</h2>
        <div className="list">
          <Row term="Business name" detail={view.shop} />
          <Row term="City" detail={view.city} />
          <Row term="Your name" detail={view.owner || "—"} />
        </div>
        <p className="list-footer t-footnote tone-secondary">{appCopy.businessFooter}</p>
      </section>
      <section className="group">
        <h2 className="t-footnote group-label">{appCopy.notifications}</h2>
        <div className="form-grid">
          <p className="t-callout tone-secondary">{appCopy.preferencesNote}</p>
          <Switch label={appCopy.emailSummaries} checked={summaries} onCheckedChange={setSummaries} />
          <Field label={appCopy.email} htmlFor="notify-email">
            <Input id="notify-email" type="email" autoComplete="email" value={email} onChange={(event) => { setSaved(false); setEmail(event.target.value) }} />
          </Field>
          {error ? <p className="t-footnote tone-danger" role="alert">{error}</p> : null}
          {saved && !dirty ? <p className="t-footnote" role="status">{appCopy.saved}</p> : null}
          <Button variant="primary" disabled={!dirty} loading={pending} onClick={save}>{appCopy.save}</Button>
        </div>
      </section>
      <section className="group">
        <h2 className="t-footnote group-label">{appCopy.demo}</h2>
        <p className="t-body">{view.daysLeft} {view.daysLeft === 1 ? "day" : "days"} left · {view.minutes} minutes of recent calls</p>
        <p className="t-footnote tone-secondary">{appCopy.demoFooter.replace("{date}", view.ends)}</p>
      </section>
      <section className="group">
        <div className="list">
          <Link className="list-row" href={`/o/${view.slug}/settings/help`}><span className="list-main t-headline">{appCopy.help}</span></Link>
          <Link className="list-row" href={`/o/${view.slug}/settings/help#home`}><span className="list-main t-headline">{appCopy.addHome}</span></Link>
          <a className="list-row" href="/privacy"><span className="list-main t-headline">{appCopy.privacy}</span></a>
        </div>
      </section>
      <section className="group">
        <Button variant="danger" onClick={() => setConfirm(true)}>{appCopy.signOut}</Button>
      </section>
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title={appCopy.signOutTitle.replace("{shop}", view.shop)}
        body=""
        confirmLabel={appCopy.signOutConfirm}
        tone="danger"
        pending={pending}
        onConfirm={() => start(async () => {
          await signOutOwner(view.slug)
          router.refresh()
        })}
      />
    </>
  )
}

function Row({ term, detail }: { term: string; detail: string }) {
  return (
    <div className="list-row">
      <span className="list-main">
        <span className="t-callout tone-secondary">{term}</span>
        <span className="t-headline">{detail}</span>
      </span>
    </div>
  )
}

export function HelpPanel({ view }: { view: OwnerView }) {
  const router = useRouter()
  const [message, setMessage] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, start] = useTransition()

  function send(event: React.FormEvent) {
    event.preventDefault()
    setError(null)
    start(async () => {
      const result = await sendOwnerSupport(view.slug, message).catch(() => ({ ok: false as const, error: appCopy.couldntSave }))
      if (!result.ok) {
        setError(result.error ?? appCopy.couldntSave)
        return
      }
      setMessage("")
      router.refresh()
    })
  }

  return (
    <>
      <header className="app-title">
        <Link className="t-label" href={`/o/${view.slug}/settings`}>{appCopy.tabs.settings}</Link>
        <h1 className="t-title-1">{appCopy.help}</h1>
      </header>
      <section className="group" id="message">
        <h2 className="t-title-3">{appCopy.message}</h2>
        <p className="t-callout tone-secondary">{appCopy.personReads}</p>
        <form className="form-grid" onSubmit={send}>
          <textarea className="area" value={message} maxLength={1000} onChange={(event) => setMessage(event.target.value)} aria-label={appCopy.message} />
          {error ? <p className="t-footnote tone-danger" role="alert">{error}</p> : null}
          <Button type="submit" disabled={!message.trim()} loading={pending}>{pending ? appCopy.saving : appCopy.send}</Button>
        </form>
        {view.notes.length > 0 ? (
          <div className="sent-notes">
            <h3 className="t-footnote">{appCopy.sent}</h3>
            {view.notes.map((note) => <p key={note.id} className="t-body">{note.message}</p>)}
          </div>
        ) : null}
      </section>
      <section className="group">
        <h2 className="t-title-3">{appCopy.whatSamCanDo}</h2>
        <ul className="help-list">
          {appCopy.can.map((item) => <li key={item} className="t-body">{item}</li>)}
        </ul>
        <h2 className="t-title-3 subhead">{appCopy.doesntYet}</h2>
        <ul className="help-list">
          {appCopy.cannot.map((item) => <li key={item} className="t-body">{item}</li>)}
        </ul>
        <p className="t-body help-mail"><a className="text-link" href="mailto:hello@mountline.dev">{appCopy.emailUs}</a></p>
      </section>
      <section className="group" id="home">
        <h2 className="t-title-3">{appCopy.addHome}</h2>
        <ol>
          {appCopy.addSteps.map((step) => <li key={step} className="t-body">{step}</li>)}
        </ol>
      </section>
    </>
  )
}
