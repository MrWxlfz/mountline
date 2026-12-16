"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { appCopy } from "@/content/app"
import { StatusDot } from "@/components/system/feedback"
import { Icon } from "@/components/system/icons"
import type { Presence } from "@/lib/demo/receptionist-status"

export function StatusCard({ slug, initial, paused }: { slug: string; initial: Presence; paused: boolean }) {
  const [presence, setPresence] = useState(initial)
  const [isPaused, setPaused] = useState(paused)
  useEffect(() => {
    let stop = false
    async function tick() {
      try {
        const response = await fetch(`/o/${slug}/live`, { cache: "no-store" })
        if (!response.ok || stop) return
        const body = (await response.json()) as { presence?: Presence; paused?: boolean }
        if (!stop && body.presence) setPresence(body.presence)
        if (!stop && typeof body.paused === "boolean") setPaused(body.paused)
      } catch {
        // The next poll retries.
      }
    }
    void tick()
    const id = window.setInterval(tick, 3000)
    return () => {
      stop = true
      window.clearInterval(id)
    }
  }, [slug])
  const state = presence.state === "answering" || presence.state === "call" ? "live" : presence.state === "paused" ? "paused" : presence.state === "off" ? "off" : "unset"
  return (
    <Link className="list status-card" href={`/o/${slug}/receptionist`} aria-live="polite">
      <span className="list-main">
        <StatusDot state={state === "live" ? "live" : state} label={presence.label} />
        <span className="t-callout">{presence.detail}</span>
        {isPaused ? <span className="t-label">{appCopy.turnOn}</span> : null}
      </span>
      <Icon name="chevron" />
    </Link>
  )
}
