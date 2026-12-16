"use client"

import { useRef, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Mark } from "@/components/brand/wordmark"
import { submitOwnerPasscode } from "@/app/o/actions"
import { appCopy } from "@/content/app"
import { Liquid } from "@/components/system/liquid"
import { markOwnerBoot, OwnerBoot } from "@/components/owner/boot"

const DIGITS = 6

export function OwnerPasscode({ slug, shopName }: { slug: string; shopName: string }) {
  const router = useRouter()
  const boxes = useRef<Array<HTMLInputElement | null>>([])
  const [code, setCode] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [entered, setEntered] = useState(false)
  const [pending, startTransition] = useTransition()

  function focusAt(index: number) {
    boxes.current[Math.max(0, Math.min(DIGITS - 1, index))]?.focus()
  }

  function apply(next: string, focusIndex: number) {
    const clean = next.replace(/\D/g, "").slice(0, DIGITS)
    setCode(clean)
    focusAt(focusIndex)
  }

  function onChange(index: number, raw: string) {
    const digits = raw.replace(/\D/g, "")
    if (digits.length > 1) {
      const merged = (code.slice(0, index) + digits).replace(/\D/g, "").slice(0, DIGITS)
      apply(merged, Math.min(merged.length, DIGITS - 1))
      return
    }
    const next = (code.slice(0, index) + digits + code.slice(index + 1)).replace(/\D/g, "").slice(0, DIGITS)
    apply(next, digits ? index + 1 : index)
  }

  function onKeyDown(index: number, event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace" && !code[index] && index > 0) {
      event.preventDefault()
      apply(code.slice(0, index - 1) + code.slice(index), index - 1)
    }
    if (event.key === "ArrowLeft" && index > 0) focusAt(index - 1)
    if (event.key === "ArrowRight" && index < DIGITS - 1) focusAt(index + 1)
  }

  function onPaste(event: React.ClipboardEvent<HTMLInputElement>) {
    const text = event.clipboardData.getData("text")
    if (!/\d/.test(text)) return
    event.preventDefault()
    const clean = text.replace(/\D/g, "").slice(0, DIGITS)
    apply(clean, Math.min(clean.length, DIGITS - 1))
  }

  function submit(event: React.FormEvent) {
    event.preventDefault()
    if (code.length !== DIGITS) return
    setError(null)
    startTransition(async () => {
      const result = await submitOwnerPasscode(slug, code)
      if (!result.ok) {
        setError(result.error === "That code didn't match." ? "That code didn't work. Check the 6 digits and try again." : result.error)
        return
      }
      markOwnerBoot()
      setEntered(true)
      router.refresh()
    })
  }

  return (
    <div className="auth">
      <Liquid variant="full" />
      <section className="auth-in">
        <Mark />
        <h1 className="t-title-1">{appCopy.passcodeTitle}</h1>
        {shopName ? <p className="t-callout tone-secondary">{shopName}</p> : null}
        <p className="t-callout tone-secondary">{appCopy.passcodeLead}</p>
        <form onSubmit={submit}>
          <div className="digits" role="group" aria-label="Passcode">
            {Array.from({ length: DIGITS }, (_, index) => (
              <input
                key={index}
                ref={(node) => { boxes.current[index] = node }}
                inputMode="numeric"
                autoComplete={index === 0 ? "one-time-code" : "off"}
                aria-label={`Digit ${index + 1}`}
                value={code[index] ?? ""}
                onChange={(event) => onChange(index, event.target.value)}
                onKeyDown={(event) => onKeyDown(index, event)}
                onPaste={onPaste}
                onFocus={(event) => event.currentTarget.select()}
              />
            ))}
          </div>
          {error ? <p className="t-footnote tone-danger" role="alert">{error}</p> : null}
          <button className="btn" data-variant="primary" data-size="lg" type="submit" disabled={pending || code.length !== DIGITS}>
            {pending ? appCopy.checking : appCopy.continue}
          </button>
        </form>
      </section>
      {entered ? <OwnerBoot hold /> : null}
    </div>
  )
}
