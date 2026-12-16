"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import { submitSamRequest } from "@/app/actions/submit-sam-request"
import { Aurora } from "@/components/surface/aurora"
import { mailtoHref, site } from "@/content/site"
import { SourceFields } from "./first-touch"

const { form, sam } = site
const [beforePrivacy, afterPrivacy] = form.privacy.split("/privacy")
const [beforeEmail, afterEmail] = form.error.split(site.contact.email)
const [beforeCall, afterCall] = form.success.split(sam.number)
const other = form.trades[form.trades.length - 1]

export function RequestSection({ compact = false }: { compact?: boolean }) {
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle")
  const [custom, setCustom] = useState(false)
  const sending = status === "sending"
  const successRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (status === "success") successRef.current?.focus()
  }, [status])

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
    <section className={compact ? "sf-section" : "sf-close"} id="contact">
      {!compact && <Aurora wash />}
      <div className={compact ? "sf-wrap sf-narrow" : "sf-wrap sf-split"}>
        {!compact && (
          <div className="rv">
            <p className="sf-kicker">{sam.early}</p>
            <h2>{form.title}</h2>
            <p className="sf-lead">{form.lead}</p>
          </div>
        )}
        <div className={compact ? undefined : "rv"}>
          <div role="status">
            {status === "success" && (
              <div className="sf-copy" tabIndex={-1} ref={successRef}>
                <p>{beforeCall}<a className="sf-text sf-hit" href={sam.tel}>{sam.number}</a>{afterCall}</p>
              </div>
            )}
            {sending && <span className="sr-only">{form.sending}</span>}
          </div>
          {status !== "success" && (
            <form className="sf-form" id="sam-request" method="post" onSubmit={submit} aria-busy={sending}>
              <div className="sf-two">
                <label className="sf-field">{form.name}
                  <input className="ml-field" name="name" autoComplete="name" maxLength={100} required />
                </label>
                <label className="sf-field">{form.business}
                  <input className="ml-field" name="business" autoComplete="organization" maxLength={100} required />
                </label>
              </div>
              <div className="sf-two">
                <label className="sf-field">{form.trade}
                  <select className="ml-field" name="trade" required defaultValue="" onChange={e => setCustom(e.target.value === other)}>
                    <option value="" disabled />
                    {form.trades.map(value => <option key={value}>{value}</option>)}
                  </select>
                </label>
                <label className="sf-field">{form.phone}
                  <input className="ml-field" name="phone" type="tel" autoComplete="tel" maxLength={30} />
                </label>
              </div>
              {custom && (
                <label className="sf-field">{other}
                  <input className="ml-field" name="other" maxLength={80} required />
                </label>
              )}
              <div className="sf-two">
                <label className="sf-field">{form.email}
                  <input className="ml-field" name="email" type="email" autoComplete="email" maxLength={200} required />
                </label>
                <label className="sf-field">{form.heard}
                  <select className="ml-field" name="heard" defaultValue="">
                    <option value="" />
                    {form.sources.map(value => <option key={value}>{value}</option>)}
                  </select>
                </label>
              </div>
              <input className="sf-hp" type="text" name="company_website" tabIndex={-1} aria-hidden="true" autoComplete="off" />
              <SourceFields />
              <button className="sf-btn sf-hit" disabled={sending}>{sending ? form.sending : sam.try}</button>
              <p className="sf-fine">{beforePrivacy}<a className="sf-text sf-hit" href="/privacy">/privacy</a>{afterPrivacy}</p>
              <div role="alert">
                {status === "error" && <p className="sf-error">{beforeEmail}<a className="sf-text sf-hit" href={mailtoHref}>{site.contact.email}</a>{afterEmail}</p>}
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
