"use client"

import { useEffect, useState, useSyncExternalStore } from "react"
import { completeOwnerIntro } from "@/app/o/actions"
import { Mark } from "@/components/brand/wordmark"
import { appCopy } from "@/content/app"
import { Liquid } from "@/components/system/liquid"
import { installReady, rememberInstallPrompt, runInstall, ShareMark } from "@/components/owner/install"

const KEY = "ml-owner-onboarded"

export function onboardingKey(slug: string) {
  return `${KEY}:${slug}`
}

const tourListeners = new Set<() => void>()

function readTour(slug: string) {
  try {
    return localStorage.getItem(onboardingKey(slug)) !== "1"
  } catch {
    return false
  }
}

export function dismissOwnerTour(slug: string) {
  try {
    localStorage.setItem(onboardingKey(slug), "1")
  } catch {
    // The tour can show again on this device.
  }
  for (const listener of tourListeners) listener()
}

/** Server and the hydration render stay false. The client snapshot reads localStorage after that. */
export function useOwnerTour(slug: string) {
  return useSyncExternalStore(
    (listener) => {
      tourListeners.add(listener)
      return () => tourListeners.delete(listener)
    },
    () => readTour(slug),
    () => false,
  )
}

export function OwnerOnboarding({ slug, owner, shop, onDone }: { slug: string; owner: string; shop: string; asks?: string; onDone: () => void }) {
  const [step, setStep] = useState(0)
  const [android, setAndroid] = useState(false)
  const name = owner.trim() || "there"

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previous
    }
  }, [])

  function close() {
    void completeOwnerIntro(slug)
    onDone()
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

  return (
    <div className="auth" data-overlay="true" role="dialog" aria-modal="true" aria-label="Welcome">
      <Liquid variant="full" />
      <section className="auth-in">
        <p className="t-footnote tone-secondary">{step + 1} of 4</p>
        {step === 0 ? (
          <>
            <Mark />
            <h2 className="t-title-1">{appCopy.onboarding.hi.replace("{name}", name)}</h2>
            <p className="t-body">{appCopy.onboarding.meet.replace("{shop}", shop)}</p>
          </>
        ) : null}
        {step === 1 ? (
          <>
            <h2 className="t-title-2">{appCopy.onboarding.does}</h2>
            <p className="t-body">{appCopy.onboarding.doesBody}</p>
          </>
        ) : null}
        {step === 2 ? (
          <>
            <h2 className="t-title-2">{appCopy.onboarding.home}</h2>
            {android ? <p className="t-body">Install it so the shop opens like an app.</p> : <p className="t-body">In Safari, tap <ShareMark /> Share, then Add to Home Screen.</p>}
          </>
        ) : null}
        {step === 3 ? (
          <>
            <h2 className="t-title-2">{appCopy.onboarding.ready}</h2>
            <p className="t-body">This is {shop}.</p>
          </>
        ) : null}
        <div className="stack gap-2">
          {step === 2 && android ? <button className="btn" data-variant="secondary" type="button" onClick={() => { void runInstall() }}>Install</button> : null}
          <button className="btn" data-variant="primary" data-size="lg" type="button" onClick={next}>{step === 3 ? "Open" : appCopy.onboarding.next}</button>
          {step < 3 ? <button className="btn" data-variant="ghost" type="button" onClick={close}>{appCopy.onboarding.skip}</button> : null}
        </div>
      </section>
    </div>
  )
}
