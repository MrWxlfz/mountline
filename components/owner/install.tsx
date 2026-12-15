"use client"

import { useEffect, useState } from "react"

const DISMISS_KEY = "ml-a2hs-dismissed"
const WEEK = 7 * 24 * 60 * 60 * 1000

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }

let waiting: InstallEvent | null = null

function remember(event: Event) {
  event.preventDefault()
  waiting = event as InstallEvent
}

if (typeof window !== "undefined") {
  const early = (window as Window & { __mlInstall?: Event }).__mlInstall
  if (early) waiting = early as InstallEvent
  window.addEventListener("beforeinstallprompt", (event) => {
    remember(event)
    window.dispatchEvent(new Event("ml-install"))
  })
  window.addEventListener("ml-install", () => {
    const next = (window as Window & { __mlInstall?: Event }).__mlInstall
    if (next) waiting = next as InstallEvent
  })
}

export function installReady() {
  return waiting != null
}

export async function runInstall() {
  if (!waiting) return false
  await waiting.prompt()
  waiting = null
  return true
}

export function rememberInstallPrompt() {
  try {
    localStorage.setItem(DISMISS_KEY, String(Date.now()))
  } catch {
    // The prompt can show again next visit.
  }
}

function iosSafari() {
  const ua = navigator.userAgent
  const apple = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  const safari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua)
  return apple && safari
}

function standalone() {
  const ios = "standalone" in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone)
  return ios || window.matchMedia("(display-mode: standalone)").matches
}

function dismissed() {
  try {
    const at = Number(localStorage.getItem(DISMISS_KEY) || "0")
    return Number.isFinite(at) && Date.now() - at < WEEK
  } catch {
    return false
  }
}

export function InstallPrompt() {
  const [mode, setMode] = useState<"off" | "ios" | "android">("off")

  useEffect(() => {
    if (standalone() || dismissed()) return
    const sync = () => {
      if (standalone() || dismissed()) {
        setMode("off")
        return
      }
      if (iosSafari()) setMode("ios")
      else if (installReady()) setMode("android")
    }
    sync()
    window.addEventListener("ml-install", sync)
    return () => window.removeEventListener("ml-install", sync)
  }, [])

  if (mode === "off") return null

  function close() {
    rememberInstallPrompt()
    setMode("off")
  }

  return (
    <div className="own-a2hs" role="dialog" aria-label="Add to Home Screen">
      <div className="own-a2hs-copy">
        {mode === "ios" ? (
          <p>Add this to your Home Screen. Tap <ShareMark /> Share, then Add to Home Screen.</p>
        ) : (
          <p>Add this to your Home Screen.</p>
        )}
      </div>
      <div className="own-a2hs-actions">
        {mode === "android" ? (
          <button type="button" className="own-a2hs-go" onClick={() => { void runInstall().then(close) }}>Install</button>
        ) : null}
        <button type="button" className="own-a2hs-x" onClick={close}>Not now</button>
      </div>
    </div>
  )
}

export function ShareMark() {
  return (
    <svg className="own-share" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <path d="M12 15V4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M8 7.5 12 3.5l4 4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 11.5V19a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-7.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  )
}
