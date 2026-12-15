"use client"

import { useState } from "react"
import { completeOwnerIntro } from "@/app/o/actions"
import { MountlineMark } from "@/components/brand/wordmark"
import { installReady, rememberInstallPrompt, runInstall, ShareMark } from "@/components/owner/install"

const KEY = "ml-owner-onboarded"

function asksPhrase(asks: string) {
  const parts = asks.split(", ").map((part) => part.trim()).filter(Boolean)
    .map((part) => part.charAt(0).toLowerCase() + part.slice(1))
  if (parts.length === 0) return "the details you set"
  if (parts.length === 1) return parts[0]
  return `${parts.slice(0, -1).join(", ")}, and ${parts[parts.length - 1]}`
}

export function onboardingKey(slug: string) {
  return `${KEY}:${slug}`
}

export function OwnerOnboarding({
  slug,
  owner,
  shop,
  asks,
  onDone,
}: {
  slug: string
  owner: string
  shop: string
  asks: string
  onDone: () => void
}) {
  const [step, setStep] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const [android, setAndroid] = useState(false)

  function close() {
    try {
      localStorage.setItem(onboardingKey(slug), "1")
    } catch {
      // The tour can show again on this device.
    }
    void completeOwnerIntro(slug)
    setLeaving(true)
    window.setTimeout(onDone, 220)
  }

  function next() {
    if (step === 2) rememberInstallPrompt()
    if (step >= 3) {
      close()
      return
    }
    setStep((value) => value + 1)
    if (step === 1) setAndroid(installReady())
  }

  const name = owner.trim() || "there"

  return (
    <div className="own-tour" data-leave={leaving ? "true" : "false"}>
      <div className="own-tour-bar">
        <span className="own-dots" aria-hidden="true">
          {[0, 1, 2, 3].map((dot) => <i key={dot} data-on={dot === step ? "true" : "false"} />)}
        </span>
        {step < 3 ? <button type="button" className="own-tour-skip" onClick={close}>Skip</button> : <span />}
      </div>
      <div className="own-tour-slide" key={step}>
        {step === 0 ? (
          <>
            <MountlineMark className="own-mark" />
            <h2>Hi {name}</h2>
            <p>Meet Sam for {shop}.</p>
          </>
        ) : null}
        {step === 1 ? (
          <>
            <h2>What Sam does</h2>
            <ul>
              <li>He answers this demo line.</li>
              <li>He collects {asksPhrase(asks)}.</li>
              <li>He doesn’t book, quote prices, or text.</li>
            </ul>
          </>
        ) : null}
        {step === 2 ? (
          <>
            <h2>Add to Home Screen</h2>
            {android ? (
              <p>Install it so the shop opens like an app.</p>
            ) : (
              <p>In Safari, tap <ShareMark /> Share, then Add to Home Screen.</p>
            )}
          </>
        ) : null}
        {step === 3 ? (
          <>
            <h2>You’re set</h2>
            <p>This is {shop}.</p>
          </>
        ) : null}
      </div>
      <div className="own-tour-actions">
        {step === 2 && android ? (
          <button type="button" className="own-cta" onClick={() => { void runInstall() }}>Install</button>
        ) : null}
        <button type="button" className="own-cta" onClick={next}>{step === 3 ? "Open" : "Next"}</button>
      </div>
    </div>
  )
}
