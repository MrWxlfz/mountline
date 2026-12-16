"use client"

import { useEffect, useRef } from "react"
import { Mark } from "@/components/brand/wordmark"

const BOOT_KEY = "ml-owner-boot"

export function markOwnerBoot() {
  try {
    sessionStorage.setItem(BOOT_KEY, "1")
  } catch {
    // Private mode can block storage. The loader still shows on the next page.
  }
}

/** A short mark pulse. It fades as soon as the dashboard is on screen. */
export function OwnerBoot({ hold = false }: { hold?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (hold) return
    const node = ref.current
    if (!node) return
    let fromSignIn = false
    try {
      fromSignIn = sessionStorage.getItem(BOOT_KEY) === "1"
      sessionStorage.removeItem(BOOT_KEY)
    } catch {
      fromSignIn = false
    }
    if (fromSignIn) node.classList.add("boot-out")
    const done = window.setTimeout(() => node.remove(), fromSignIn ? 200 : 520)
    return () => window.clearTimeout(done)
  }, [hold])

  return (
    <div ref={ref} className={hold ? "boot boot-hold" : "boot"} aria-hidden="true">
      <Mark className="boot-mark" />
    </div>
  )
}
