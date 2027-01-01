"use client"

import { useMemo, useState, type FormEvent } from "react"
import { submitSamRequest } from "@/app/actions/submit-sam-request"
import { CallDemo } from "@/components/mountline/widgets"
import { SourceFields } from "@/components/site/first-touch"
import { Button } from "@/components/system/button"
import { ChoiceList } from "@/components/system/choice"
import { Field, Input, Select, Textarea } from "@/components/system/field"
import { site } from "@/content/site"

const copy = site.contactPage
const interests = copy.interests.map(([value, label]) => ({ value, label }))

export function ContactForm({
  initialInterest,
  samOnly = false,
  initialStatus = "idle",
  initialName = "",
}: {
  initialInterest?: string
  samOnly?: boolean
  initialStatus?: "idle" | "success" | "error"
  initialName?: string
}) {
  const preset = interests.some((item) => item.value === initialInterest) ? initialInterest! : ""
  const [selected, setSelected] = useState<string[]>(preset ? [preset] : [])
  const [trade, setTrade] = useState("")
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">(initialStatus)
  const [name, setName] = useState(initialName)
  const [error, setError] = useState<string | null>(initialStatus === "error" ? copy.error : null)
  const otherOnly = selected.length === 1 && selected[0] === "other"
  const needsTrade = selected.includes("sam")
  const first = useMemo(() => name.trim().split(/\s+/)[0] || "there", [name])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === "sending") return
    if (selected.length === 0) {
      setError("Choose at least one.")
      return
    }
    const data = new FormData(event.currentTarget)
    for (const interest of selected) data.append("interests", interest)
    setStatus("sending")
    setError(null)
    try {
      const result = await submitSamRequest(data)
      setStatus(result)
      if (result === "error") setError(copy.error)
    } catch {
      setStatus("error")
      setError(copy.error)
    }
  }

  if (status === "success") {
    return (
      <div className="inquiryCard inquirySuccess" role="status" tabIndex={-1}>
        <p className="t-body">{copy.success.replace("{first}", first)}</p>
        {selected.includes("sam") ? (
          <>
            <CallDemo label="Call Sam" />
            <p className="t-footnote tone-secondary">{site.homePage.disclosure}</p>
          </>
        ) : null}
      </div>
    )
  }

  return (
    <form id="sam-request" className="inquiryCard form-grid" method="post" onSubmit={submit} aria-busy={status === "sending"}>
      {!samOnly && <fieldset className="form-grid">
        <legend className="t-label">{copy.interestsLabel}</legend>
        <ChoiceList type="multi" label={copy.interestsLabel} value={selected} onChange={(next) => { setSelected(next); if (error === "Choose at least one.") setError(null) }} options={interests} />
      </fieldset>}
      <Field label={copy.name} htmlFor="name">
        <Input id="name" name="name" autoComplete="name" required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} />
      </Field>
      <Field label={copy.business} htmlFor="business">
        <Input id="business" name="business" autoComplete="organization" required maxLength={100} />
      </Field>
      <Field label={copy.email} htmlFor="email">
        <Input id="email" name="email" type="email" autoComplete="email" required maxLength={200} />
      </Field>
      <Field label={copy.phone} htmlFor="phone" optional>
        <Input id="phone" name="phone" type="tel" autoComplete="tel" maxLength={30} />
      </Field>
      {needsTrade ? (
        <Field label={copy.trade} htmlFor="trade">
          <Select id="trade" name="trade" required value={trade} onChange={(event) => setTrade(event.target.value)} placeholder="Choose" options={site.form.trades.map((value) => ({ value, label: value }))} />
        </Field>
      ) : null}
      {needsTrade && trade === "Other" ? (
        <Field label="Other" htmlFor="other">
          <Input id="other" name="other" required maxLength={80} />
        </Field>
      ) : null}
      <Field label={copy.message} hint={otherOnly ? undefined : copy.messageHint} htmlFor="message">
        <Textarea aria-describedby={otherOnly ? undefined : "message-hint"} id="message" name="message" required={otherOnly} maxLength={2000} />
      </Field>
      <Field label={copy.heard} htmlFor="heard" optional>
        <Select id="heard" name="heard" defaultValue="" options={site.form.sources.map((value) => ({ value, label: value }))} placeholder=" " />
      </Field>
      <p className="t-footnote tone-secondary">{samOnly ? "Submitting this request won’t start your trial." : copy.pricing}</p>
      <input className="hp" type="text" name="company_website" tabIndex={-1} aria-hidden="true" autoComplete="off" />
      <SourceFields />
      {error ? <p className="t-footnote tone-danger" role="alert">{error}</p> : null}
      <Button type="submit" variant="primary" size="lg" loading={status === "sending"}>{status === "sending" ? copy.sending : samOnly ? site.sam.try : copy.send}</Button>
      <p className="t-footnote tone-secondary">{copy.privacy} <a className="text-link" href="/privacy">{copy.privacyLink}</a></p>
    </form>
  )
}
