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

  function pause() {
    setError(null)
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
      <div className="own-wrap">
        <header className="own-head">
          <div className="own-head-top">
            <p className="own-hello">{greeting}</p>
            <span className="own-mark" aria-label="Mountline"><MountlineMark /></span>
          </div>
          <div className="own-title">
            <h1>{shop}</h1>
            <span className="own-demo">Demo</span>
          </div>
        </header>

        {currentLive ? <LiveCard live={currentLive} /> : <ReadyCard paused={isPaused} />}

        <div className="own-cols">
          <section className="own-card">
            <h2>Recent calls</h2>
            {calls.length === 0 ? (
              <div className="own-empty">
                <p>No calls yet.</p>
                <p>When someone rings this line, the call shows up here.</p>
              </div>
            ) : (
              <ul className="own-calls">
                {calls.map((call) => (
                  <CallRow key={call.id} call={call} />
                ))}
              </ul>
            )}
          </section>

          <section className="own-card">
            <h2>What Sam covers</h2>
            <dl className="own-facts">
              <div>
                <dt>Hours</dt>
                <dd>
                  {hours.length ? (
                    <ul className="own-hours">
                      {hours.map((row) => (
                        <li key={row.label}>
                          <span>{row.label}</span>
                          <span>{row.value}</span>
                        </li>
                      ))}
                    </ul>
                  ) : "The shop’s usual hours."}
                </dd>
              </div>
              <div>
                <dt>Services</dt>
                <dd>{services.length ? <ItemList items={services} /> : "Whatever the caller needs help with."}</dd>
              </div>
              <div>
                <dt>Service area</dt>
                <dd>{area.length ? area.join(", ") : "The shop’s usual area."}</dd>
              </div>
              <div>
                <dt>Sam asks for</dt>
                <dd>{collects.length ? <ItemList items={collects} /> : "Name, callback number, and what they need."}</dd>
              </div>
            </dl>
          </section>

          <section className="own-card own-wide">
            <h2>This trial</h2>
            <div className="own-meter">
              <Meter label={`${minutes} / 60 min`} value={minutes} total={60} live={Boolean(currentLive)} />
              <Meter label={`${daysLeft} days left`} value={7 - daysLeft} total={7} live={Boolean(currentLive)} />
            </div>
            <p className="own-honest">Sam doesn’t book, quote prices, or text.</p>
          </section>
        </div>

        <div className="own-actions">
          <a className="own-trial" href="/receptionist#contact">Start your 7-day trial</a>
          <button type="button" className="own-pause" disabled={pending} onClick={pause}>
            {isPaused ? "Turn Sam back on" : "Pause Sam"}
          </button>
          <p>{isPaused ? "Sam is paused. Callers hear the Mountline demo line." : "On a real trial, you just turn off call forwarding."}</p>
          {error ? <p className="own-error">{error}</p> : null}
        </div>

        {installed ? null : (
          <p className="own-install">Add to Home Screen from the share menu to keep this on your phone.</p>
        )}
      </div>
    </main>
  )
}

function ReadyCard({ paused }: { paused: boolean }) {
  return (
    <article className="own-ready">
      <p className="own-ready-kicker">{paused ? "Sam is paused" : "Sam is ready"}</p>
      <p>{paused ? "Callers hear the Mountline demo line." : "He’ll pick up when the line rings."}</p>
    </article>
  )
}

function LiveCard({ live }: { live: NonNullable<OwnerLive> }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])
  const elapsed = Math.max(0, now - Date.parse(live.startedAt))
  const who = live.callerLast4 ? `Caller ···${live.callerLast4}` : "Caller"
  const status = live.status === "starting" ? "Sam is connecting" : "Sam is taking the request"
  return (
    <article className="own-live" aria-live="polite">
      <div className="own-live-row">
        <div>
          <p className="own-live-kicker"><i aria-hidden="true" />On a call</p>
          <h2>{who}</h2>
          <p>{status}</p>
        </div>
        <p className="own-timer">{formatDuration(elapsed)}</p>
      </div>
    </article>
  )
}

function CallRow({ call }: { call: OwnerCallCard }) {
  const [open, setOpen] = useState(false)
  return (
    <li>
      <button type="button" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <span>
          <time dateTime={call.at}>{formatWhen(call.at)}</time>
          {call.durationMs != null ? <span className="own-dur">{formatDuration(call.durationMs)}</span> : null}
          {call.sample ? <span className="own-sample">Sample</span> : null}
        </span>
        <p className={open ? undefined : "own-oneline"}>{call.summary}</p>
      </button>
    </li>
  )
}

function ItemList({ items }: { items: string[] }) {
  return (
    <ul className="own-items">
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  )
}

function Meter({ label, value, total, live }: { label: string; value: number; total: number; live: boolean }) {
  const width = `${Math.max(0, Math.min(100, total === 0 ? 0 : (value / total) * 100))}%`
  return (
    <div>
      <div className="own-meter-top">
        <span>{label}</span>
      </div>
      <div className="own-bar" data-live={live ? "true" : "false"} aria-hidden="true"><span style={{ width }} /></div>
    </div>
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
