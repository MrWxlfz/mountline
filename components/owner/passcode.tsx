"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Wordmark } from "@/components/brand/wordmark"
import { LiquidBackdrop } from "@/components/sign-in/liquid"
import { submitOwnerPasscode } from "@/app/o/actions"

export function OwnerPasscode({ slug, shopName }: { slug: string; shopName: string }) {
  const router = useRouter()
  const [code, setCode] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  function submit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)
    startTransition(async () => {
      const result = await submitOwnerPasscode(slug, code)
      if (!result.ok) {
        setError(result.error)
        return
      }
      router.refresh()
    })
  }

  return (
    <div className="liquid-page">
      <LiquidBackdrop />
      <section className="liquid-card">
        <Wordmark size={18} />
        <h1>{shopName || "Sam"}</h1>
        <p className="liquid-lead">Enter the 6-digit code from Mountline.</p>
        <form className="liquid-form" onSubmit={submit}>
          <label>
            Passcode
            <input
              inputMode="numeric"
              autoComplete="one-time-code"
              aria-label="Passcode"
              value={code}
              maxLength={6}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
            />
          </label>
          {error ? <p className="liquid-error">{error}</p> : null}
          <button type="submit" disabled={pending || code.length !== 6}>{pending ? "Checking…" : "Continue"}</button>
        </form>
      </section>
    </div>
  )
}
