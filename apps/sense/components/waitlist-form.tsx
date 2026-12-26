"use client"

import { FormEvent, useEffect, useState } from "react"
import { FormField } from "@/components/affect/form-field"

type Status = "idle" | "loading" | "success" | "duplicate" | "error" | "unavailable"

export function WaitlistForm() {
  const [email, setEmail] = useState("")
  const [status, setStatus] = useState<Status>("idle")
  const [message, setMessage] = useState("")
  const [available, setAvailable] = useState<boolean | null>(null)

  useEffect(() => {
    fetch("/api/waitlist")
      .then((response) => response.json())
      .then((data: { available?: boolean }) => setAvailable(Boolean(data.available)))
      .catch(() => setAvailable(false))
  }, [])

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setStatus("loading")
    setMessage("")
    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      })
      const data = (await response.json()) as { ok?: boolean; duplicate?: boolean; message?: string }
      if (response.status === 503) {
        setStatus("unavailable")
        setMessage(data.message ?? "Waitlist storage is not configured.")
        return
      }
      if (!response.ok || !data.ok) {
        setStatus("error")
        setMessage(data.message ?? "The email could not be saved.")
        return
      }
      setStatus(data.duplicate ? "duplicate" : "success")
      setMessage(data.message ?? "Saved.")
    } catch {
      setStatus("error")
      setMessage("The waitlist request failed. Check the connection and try again.")
    }
  }

  if (available === false) {
    return (
      <p className="note" id="waitlist">
        A public waitlist is not open. No authorized storage backend is configured for this concept,
        so the site does not collect emails.
      </p>
    )
  }

  return (
    <form className="waitlist" id="waitlist" onSubmit={onSubmit} noValidate>
      <FormField
        label="Email"
        hint="Local concept preview only. Submissions are not sent to Mountline production systems."
        error={status === "error" || status === "unavailable" ? message : undefined}
        required
      >
        <input
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          spellCheck={false}
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            if (status === "error" || status === "unavailable") {
              setStatus("idle")
              setMessage("")
            }
          }}
          placeholder="you@example.com"
        />
      </FormField>
      <button className="btn" type="submit" disabled={status === "loading" || available === null}>
        {status === "loading" ? "Saving…" : "Join the waitlist"}
      </button>
      <p className="note" aria-live="polite">
        {status === "success" || status === "duplicate" ? message : null}
      </p>
    </form>
  )
}
