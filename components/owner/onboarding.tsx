"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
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
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<() => void>(() => {})

  function close() {
    void completeOwnerIntro(slug)
    onDone()
  }

  useEffect(() => {
    closeRef.current = close
  })

  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const root = dialogRef.current
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    function items() {
      if (!root) return []
      return [...root.querySelectorAll<HTMLElement>("button, a[href], input, select, textarea")].filter((el) => !el.hasAttribute("disabled"))
    }

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault()
        closeRef.current()
        return
      }
      if (event.key !== "Tab" || !root) return
      const list = items()
      if (list.length === 0) {
        event.preventDefault()
        return
      }
      const first = list[0]
      const last = list[list.length - 1]
      const active = document.activeElement
      const inside = active instanceof Node && root.contains(active)
      if (event.shiftKey && (!inside || active === first)) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && (!inside || active === last)) {
        event.preventDefault()
        first?.focus()
      }
    }

    function onFocusIn(event: FocusEvent) {
      if (!root || !(event.target instanceof Node) || root.contains(event.target)) return
      items()[0]?.focus()
    }

    document.addEventListener("keydown", onKey)
    document.addEventListener("focusin", onFocusIn)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("focusin", onFocusIn)
      document.body.style.overflow = previousOverflow
      if (opener && opener.isConnected) opener.focus()
    }
  }, [])

  useEffect(() => {
    const primary = dialogRef.current?.querySelector<HTMLElement>('[data-variant="primary"]')
    primary?.focus()
  }, [step])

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
    <div ref={dialogRef} className="auth" data-overlay="true" role="dialog" aria-modal="true" aria-label="Welcome" tabIndex={-1}>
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
