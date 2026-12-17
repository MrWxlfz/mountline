"use client"

import { useRef, useState } from "react"
import { ArrowLeft, ArrowRight, Check, LockKeyhole, Mail } from "lucide-react"
import { Mark, Wordmark } from "@/components/brand/wordmark"
import { Aurora } from "@/components/surface/aurora"
import { Appearance, useAppearance } from "@/components/mountline/appearance"
import { root } from "@/components/mountline/paths"
import "@/components/mountline/application.css"
import "@/components/mountline/identity.css"

const exampleCode = "482619"
const sampleAddress = "jordan@example.com"

export function Identity() {
  const { dark, preference } = useAppearance()
  const [step, setStep] = useState<"address" | "code" | "verified">("address")
  const [digits, setDigits] = useState("")
  const [error, setError] = useState(false)
  const field = useRef<HTMLInputElement>(null)
  const title = useRef<HTMLHeadingElement>(null)

  function navigate(next: typeof step) {
    setDigits("")
    setError(false)
    setStep(next)
    requestAnimationFrame(() => {
      if (next === "code" && matchMedia("(pointer: fine)").matches) field.current?.focus()
      else title.current?.focus()
    })
  }

  return <div className="direction unified uApp uIdentity" data-preference={preference} data-dark={dark}>
    <Aurora />
    <header>
      <a className="brandLink" aria-label="Mountline home" href={root}><Wordmark /></a>
      <Appearance />
    </header>
    <main>
      <section className="signCard">
        <div className="idTile">{step === "verified" ? <Check size={36} /> : <Mark />}</div>
        <h1 tabIndex={-1} ref={title}>{step === "address" ? "Mountline ID" : step === "code" ? "Enter your code" : "Welcome, Jordan"}</h1>
        {step === "address" && <div className="signStep">
          <p>Sign in to your workspace.</p>
          <label htmlFor="sample-address">Email address</label>
          <div className="addressField">
            <Mail size={18} /><input id="sample-address" readOnly value={sampleAddress} autoComplete="off" aria-describedby="signInfo" /><LockKeyhole size={16} />
          </div>
          <button className="action" onClick={() => navigate("code")}>Continue <ArrowRight size={18} /></button>
          <small id="signInfo">This demo uses a sample account.<br />No email will be sent.</small>
        </div>}
        {step === "code" && <form className="signStep" autoComplete="off" onSubmit={event => {
          event.preventDefault()
          if (digits === exampleCode) navigate("verified")
          else { setError(true); field.current?.select() }
        }}>
          <p>Use the demo code for {sampleAddress}.</p>
          <div className="codeHint" id="codeHint">Demo code <strong>{exampleCode}</strong></div>
          <div className="passcode" data-error={error}>
            <input ref={field} aria-label="Six-digit demo code" aria-invalid={error} aria-describedby={error ? "codeHint codeError" : "codeHint"} type="text" inputMode="numeric" autoComplete="off"
              value={digits} onChange={event => { setError(false); setDigits(event.target.value.replace(/\D/g, "").slice(0,6)) }} />
            {Array.from({length: 6}, (_, i) => <span key={i} data-next={i === Math.min(digits.length,5)} aria-hidden="true">{digits[i]}</span>)}
          </div>
          {error && <p role="alert" id="codeError">Enter the six digits shown above.</p>}
          <button type="submit" className="action">Verify code <ArrowRight size={18} /></button>
          <button type="button" className="textLink" onClick={() => navigate("address")}><ArrowLeft size={16} />Back to sign in</button>
        </form>}
        {step === "verified" && <div className="signStep">
          <p>Your sample workspace is ready.</p>
          <a className="action" href={root + "/overview"}>Open demo workspace <ArrowRight size={18} /></a>
          <button className="textLink" onClick={() => navigate("address")}><ArrowLeft size={16} />Start again</button>
        </div>}
      </section>
    </main>
    <footer><a href={root}><ArrowLeft size={15} />Back to Mountline</a><a href="/privacy">Privacy</a></footer>
  </div>
}
