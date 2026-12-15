"use client"

import { useEffect, useState, useTransition } from "react"
import { setOwnerPause } from "@/app/o/actions"
import { MountlineMark } from "@/components/brand/wordmark"
import type { HoursRow } from "@/lib/demo/hours"
import { formatDuration } from "@/lib/demo/owner-copy"

export type OwnerCallCard = {
  id: string
  at: string
  durationMs: number | null
  summary: string
  sample: boolean
}

export type OwnerLive = {
  startedAt: string
  status: string
  callerLast4: string | null
} | null

export function OwnerHome({
  slug,
  greeting,
  shop,
  paused,
  live,
  calls,
  hours,
  services,
  area,
  collects,
  minutes,
  daysLeft,
}: {
  slug: string
  greeting: string
  shop: string
  paused: boolean
  live: OwnerLive
  calls: OwnerCallCard[]
  hours: HoursRow[]
  services: string[]
  area: string[]
  collects: string[]
  minutes: number
  daysLeft: number
}) {
  const [currentLive, setCurrentLive] = useState(live)
  const [isPaused, setIsPaused] = useState(paused)
  const [error, setError] = useState<string | null>(null)
  const [installed, setInstalled] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [pending, startTransition] = useTransition()

  useEffect(() => {
    const media = window.matchMedia("(display-mode: standalone)")
    const ios = "standalone" in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone)
    const sync = () => setInstalled(media.matches || ios)
    sync()
    media.addEventListener("change", sync)
    return () => media.removeEventListener("change", sync)
  }, [])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 44)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    let stop = false
    async function tick() {
      try {
        const response = await fetch(`/o/${slug}/live`, { cache: "no-store" })
        if (!response.ok) return
        const body = (await response.json()) as { live: OwnerLive; paused?: boolean }
        if (stop) return
        setCurrentLive(body.live)
        if (typeof body.paused === "boolean") setIsPaused(body.paused)
      } catch {
        // The next poll retries. A missed tick should not blank the page.
      }
    }
    const id = window.setInterval(tick, 3000)
    return () => {
      stop = true
      window.clearInterval(id)
    }
  }, [slug])

  function applyPause() {
    setError(null)
    setConfirm(false)
    startTransition(async () => {
      const result = await setOwnerPause(slug, !isPaused)
      if (!result.ok) {
        setError(result.error)
        return
      }
      setIsPaused(result.paused)
    })
  }

  return (
    <main className="own">
      <header className="own-nav" data-scrolled={scrolled ? "true" : "false"}>
        <p className="own-nav-title">{shop}</p>
        <span className="own-mark" aria-label="Mountline"><MountlineMark /></span>
      </header>

      <div className="own-wrap">
        <div className="own-large">
          <p className="own-hello">{greeting}</p>
          <div className="own-large-row">
            <h1>{shop}</h1>
            <span className="own-demo">Demo</span>
          </div>
        </div>

        {currentLive ? <LiveCard live={currentLive} /> : <ReadyRow paused={isPaused} />}

        <div className="own-cols">
          <section>
            <h2 className="own-section">Recent calls</h2>
            <div className="own-group">
              {calls.length === 0 ? (
                <div className="own-row own-static">
                  <div>
                    <p>No calls yet.</p>
                    <p className="own-secondary">When someone rings this line, the call shows up here.</p>
                  </div>
                </div>
              ) : calls.map((call) => <CallRow key={call.id} call={call} />)}
            </div>
          </section>

          <div className="own-stack">
            <section>
              <h2 className="own-section">Hours</h2>
              <div className="own-group">
                {hours.length === 0 ? (
                  <div className="own-row own-static"><p>The shop’s usual hours.</p></div>
                ) : hours.map((row) => (
                  <div key={row.label} className="own-row own-static own-split">
                    <p>{row.label}</p>
                    <p className="own-secondary">{row.value}</p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="own-section">Services</h2>
              <div className="own-group">
                <div className="own-row own-static">
                  {services.length ? <Chips items={services} /> : <p>Whatever the caller needs help with.</p>}
                </div>
              </div>
            </section>

            <section>
              <h2 className="own-section">Service area</h2>
              <div className="own-group">
                <div className="own-row own-static">
                  {area.length ? <Chips items={area} /> : <p>The shop’s usual area.</p>}
                </div>
              </div>
            </section>

            <section>
              <h2 className="own-section">Sam asks for</h2>
              <div className="own-group">
                <div className="own-row own-static">
                  {collects.length ? <Chips items={collects} /> : <p>Name, callback number, and what they need.</p>}
                </div>
              </div>
              <p className="own-foot">Sam doesn’t book, quote prices, or text.</p>
            </section>
          </div>
        </div>

        <section>
          <h2 className="own-section">This trial</h2>
          <div className="own-group">
            <div className="own-rings">
              <Ring value={minutes} total={60} caption="of 60 min" tone="green" />
              <Ring value={daysLeft} total={7} caption="days left" tone="forest" />
            </div>
          </div>
        </section>

        <section>
          <div className="own-group">
            <div className="own-row own-static own-switch-row">
              <p>{isPaused ? "Sam is paused" : "Sam is answering"}</p>
              <button
                type="button"
                className="own-switch"
                role="switch"
                aria-checked={!isPaused}
                aria-label={isPaused ? "Sam is paused" : "Sam is answering"}
                disabled={pending}
                onClick={() => setConfirm(true)}
              >
                <i />
              </button>
            </div>
          </div>
          <p className="own-foot">On a real trial, you just turn off call forwarding.</p>
          {error ? <p className="own-foot own-error">{error}</p> : null}
        </section>

        <a className="own-cta" href="/receptionist#contact">Start your 7-day trial</a>
        {installed ? null : <p className="own-foot own-install">Add to Home Screen from the share menu to keep this on your phone.</p>}
      </div>

      {confirm ? (
        <div className="own-sheet-back" onClick={() => setConfirm(false)}>
          <div
            className="own-sheet"
            role="alertdialog"
            aria-labelledby="pause-title"
            aria-describedby="pause-body"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="own-sheet-card">
              <p id="pause-title">{isPaused ? "Turn Sam back on?" : "Pause Sam?"}</p>
              <p id="pause-body">{isPaused ? "Callers will hear this shop again." : "Callers will hear the Mountline demo line."}</p>
              <button type="button" className="own-sheet-go" disabled={pending} onClick={applyPause}>
                {isPaused ? "Turn Sam back on" : "Pause Sam"}
              </button>
            </div>
            <button type="button" className="own-sheet-cancel" onClick={() => setConfirm(false)}>Cancel</button>
          </div>
        </div>
      ) : null}
    </main>
  )
}

function ReadyRow({ paused }: { paused: boolean }) {
  return (
    <div className="own-group own-ready-group">
      <div className="own-row own-static">
        <i className="own-dot" data-on={paused ? "false" : "true"} aria-hidden="true" />
        <div>
          <p>{paused ? "Sam is paused" : "Sam is ready"}</p>
          <p className="own-secondary">{paused ? "This line is paused" : "Answering this line"}</p>
        </div>
      </div>
    </div>
  )
}

function LiveCard({ live }: { live: NonNullable<OwnerLive> }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])
  const elapsed = Math.max(0, now - Date.parse(live.startedAt))
  const who = live.callerLast4 ? `···${live.callerLast4}` : "Unknown caller"
  const status = live.status === "starting" ? "Connecting" : "Taking the request"
  return (
    <article className="own-live" aria-live="polite">
      <div>
        <p className="own-live-kicker"><i aria-hidden="true" />Sam is on a call</p>
        <p className="own-live-who">{who}</p>
        <p className="own-live-status">{status}</p>
      </div>
      <p className="own-timer">{formatDuration(elapsed)}</p>
    </article>
  )
}

function CallRow({ call }: { call: OwnerCallCard }) {
  const [open, setOpen] = useState(false)
  const when = formatWhen(call.at)
  const duration = call.durationMs != null ? formatDuration(call.durationMs) : ""
  const meta = [when, duration, call.sample ? "Sample" : ""].filter(Boolean).join(" · ")
  return (
    <div className="own-call">
      <button type="button" className="own-row" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <span className="own-call-copy">
          <span className={open ? undefined : "own-oneline"}>{call.summary}</span>
          <span className="own-secondary">{meta}</span>
        </span>
        <Chevron />
      </button>
      <div className="own-expand" data-open={open ? "true" : "false"}>
        <div>
          <p>{call.summary}</p>
        </div>
      </div>
    </div>
  )
}

function Chips({ items }: { items: string[] }) {
  return (
    <ul className="own-chips">
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  )
}

function Ring({ value, total, caption, tone }: { value: number; total: number; caption: string; tone: "green" | "forest" }) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const id = window.requestAnimationFrame(() => setOn(true))
    return () => window.cancelAnimationFrame(id)
  }, [])
  const radius = 42
  const length = 2 * Math.PI * radius
  const portion = total === 0 ? 0 : Math.max(0, Math.min(1, value / total))
  const offset = length * (1 - portion)
  return (
    <figure className="own-ring">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle className="own-ring-track" cx="50" cy="50" r={radius} />
        <circle
          className="own-ring-value"
          data-tone={tone}
          data-on={on ? "true" : "false"}
          cx="50"
          cy="50"
          r={radius}
          style={{ ["--c" as string]: String(length), ["--offset" as string]: String(offset) }}
        />
      </svg>
      <figcaption>
        <b>{value}</b>
        <span>{caption}</span>
      </figcaption>
    </figure>
  )
}

function Chevron() {
  return (
    <svg className="own-chevron" viewBox="0 0 8 13" width="8" height="13" aria-hidden="true">
      <path d="M1 1.2 6.4 6.5 1 11.8" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function formatWhen(iso: string) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ""
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date)
}
