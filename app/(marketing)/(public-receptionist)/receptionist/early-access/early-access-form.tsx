"use client"

import { useState, type FormEvent } from "react"
import { submitEarlyAccess } from "./submit-early-access"

export function EarlyAccessForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle")

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === "sending") return

    const formData = new FormData(event.currentTarget)
    setStatus("sending")
    try {
      setStatus(await submitEarlyAccess(formData))
    } catch {
      setStatus("error")
    }
  }

  return (
    <div>
      <div role="status">
        {status === "success" && <p className="lead">Thanks! I&apos;ll reach out within a couple of days.</p>}
      </div>
      {status !== "success" && (
        <form className="pt-form" method="post" onSubmit={handleSubmit}>
          <div className="pt-two">
            <label className="pt-field">
              Name
              <input className="pt-input" name="name" autoComplete="name" maxLength={100} required />
            </label>
            <label className="pt-field">
              Business name
              <input className="pt-input" name="business" autoComplete="organization" maxLength={100} required />
            </label>
          </div>
          <div className="pt-two">
            <label className="pt-field">
              Email
              <input className="pt-input" name="email" type="email" autoComplete="email" maxLength={200} required />
            </label>
            <label className="pt-field">
              Phone (optional)
              <input className="pt-input" name="phone" type="tel" autoComplete="tel" maxLength={30} />
            </label>
          </div>
          <label className="pt-field">
            What happens to your calls after hours right now?
            <textarea className="pt-input" name="message" rows={4} maxLength={2000} />
          </label>
          <input type="hidden" name="company_website" autoComplete="off" />
          <div>
            <button className="btn btn-dark btn-lg hit" disabled={status === "sending"}>
              {status === "sending" ? "Sending…" : "Request early access"}
            </button>
            <p className="small">I&apos;ll only use this to follow up about early access.</p>
            <div role="alert">
              {status === "error" && (
                <p>Something went wrong. Email me at <a className="hit underline" href="mailto:hello@mountline.dev">hello@mountline.dev</a> instead.</p>
              )}
            </div>
          </div>
        </form>
      )}
    </div>
  )
}
