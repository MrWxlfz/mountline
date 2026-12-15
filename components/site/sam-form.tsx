"use client"

import { useState, type FormEvent } from "react"
import { submitSamRequest } from "@/app/actions/submit-sam-request"
import { mailtoHref, site } from "@/content/site"
import { SourceFields } from "./first-touch"
import { CheckIcon } from "./icons"

const { form, sam } = site
const [beforePrivacy, afterPrivacy] = form.privacy.split("/privacy")
const [beforeEmail, afterEmail] = form.error.split(site.contact.email)
const [beforeCall, afterCall] = form.success.split(sam.number)
const other = form.trades[form.trades.length - 1]

export function RequestSection({ compact = false }: { compact?: boolean }) {
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle")
  const [custom, setCustom] = useState(false)
  const sending = status === "sending"

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending) return
    const data = new FormData(event.currentTarget)
    setStatus("sending")
    try {
      setStatus(await submitSamRequest(data))
    } catch {
      setStatus("error")
    }
  }

  return (
    <section className={compact ? "request compact" : "request grid-12 split block-space rv"} id="contact">
      <div>
        <span className="pill-soon"><i aria-hidden="true" />{sam.early}</span>
        <h2>{form.title}</h2>
        {!compact && <p className="lead">{form.lead}</p>}
      </div>
      <div className="form-panel">
        <div role="status">
          {status === "success" && <div className="thanks" tabIndex={-1} ref={node => node?.focus()}>
            <CheckIcon />
            <p>{beforeCall}<a className="text-link" href={sam.tel}>{sam.number}</a>{afterCall}</p>
          </div>}
          {sending && <span className="sr-only">{form.sending}</span>}
        </div>
        {status !== "success" && (
          <form className="pt-form" id="sam-request" method="post" onSubmit={submit} aria-busy={sending}>
            <div className="pt-two">
              <label className="pt-field">{form.name}
                <input className="pt-input" name="name" autoComplete="name" maxLength={100} required />
              </label>
              <label className="pt-field">{form.business}
                <input className="pt-input" name="business" autoComplete="organization" maxLength={100} required />
              </label>
            </div>
            <div className="pt-two">
              <label className="pt-field">{form.trade}
                <select className="pt-input" name="trade" required defaultValue="" onChange={e => setCustom(e.target.value === other)}>
                  <option value="" disabled />
                  {form.trades.map(value => <option key={value}>{value}</option>)}
                </select>
              </label>
              <label className="pt-field">{form.phone}
                <input className="pt-input" name="phone" type="tel" autoComplete="tel" maxLength={30} />
              </label>
            </div>
            {custom && <label className="pt-field">{other}
              <input className="pt-input" name="other" maxLength={80} required />
            </label>}
            <div className="pt-two">
              <label className="pt-field">{form.email}
                <input className="pt-input" name="email" type="email" autoComplete="email" maxLength={200} required />
              </label>
              <label className="pt-field">{form.heard}
                <select className="pt-input" name="heard" defaultValue="">
                  <option value="" />
                  {form.sources.map(value => <option key={value}>{value}</option>)}
                </select>
              </label>
            </div>
            <input type="hidden" name="company_website" autoComplete="off" />
            <SourceFields />
            <button className="btn btn-dark btn-lg" disabled={sending}>{sending ? form.sending : sam.try}</button>
            <p className="small">{beforePrivacy}<a className="text-link" href="/privacy">/privacy</a>{afterPrivacy}</p>
            <div role="alert">
              {status === "error" && <p>{beforeEmail}<a className="text-link" href={mailtoHref}>{site.contact.email}</a>{afterEmail}</p>}
            </div>
          </form>
        )}
      </div>
    </section>
  )
}
