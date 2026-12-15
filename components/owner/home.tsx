"use client"

import { useEffect, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { setOwnerPause } from "@/app/o/actions"
import { OwnerBoot } from "@/components/owner/boot"
import { InstallPrompt } from "@/components/owner/install"
import { onboardingKey, OwnerOnboarding } from "@/components/owner/onboarding"
import { OwnerSection } from "@/components/owner/section"
import { OwnerSupport } from "@/components/owner/support"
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
  owner,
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
  owner: string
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
  const [confirm, setConfirm] = useState(false)
  const [tour, setTour] = useState<boolean | null>(null)
  if (tour === null && typeof window !== "undefined") {
    let show = false
    try {
      show = localStorage.getItem(onboardingKey(slug)) !== "1"
    } catch {
      show = false
    }
    setTour(show)
  }
  const [pending, startTransition] = useTransition()
  const router = useRouter()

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
    void tick()
    const id = window.setInterval(tick, 3000)
    return () => {
      stop = true
      window.clearInterval(id)
    }
  }, [slug])

  useEffect(() => {
    router.prefetch("/receptionist")
  }, [router])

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

  const minuteShare = Math.max(0, Math.min(100, (minutes / 60) * 100))

  return (
    <>
    <OwnerBoot />
    <main className="own" data-owner-home="">
      <header className="own-top">
        <MountlineMark className="own-mark" />
      </header>
      <p className="own-hello">{greeting}</p>
      <h1>{shop}</h1>

      <StatusSlot live={currentLive} paused={isPaused} />

      <OwnerSection title="Recent calls">
        {calls.length === 0 ? (
          <div className="own-empty">
            <p>No calls yet.</p>
            <p className="own-muted">When someone rings this line, the call shows up here.</p>
          </div>
        ) : (
          <div className="own-calls">
            {calls.map((call) => <CallRow key={call.id} call={call} />)}
          </div>
        )}
      </OwnerSection>

      <OwnerSection title="Hours">
        {hours.length === 0 ? (
          <p>The shop’s usual hours.</p>
        ) : (
          <ul className="own-hours">
            {hours.map((row) => (
              <li key={row.label}>
                <span>{row.label}</span>
                <span className="own-muted">{row.value}</span>
              </li>
            ))}
          </ul>
        )}
      </OwnerSection>

      <OwnerSection title="Services">
        {services.length ? <PlainList items={services} /> : <p>Whatever the caller needs help with.</p>}
      </OwnerSection>

      <OwnerSection title="Service area">
        {area.length ? <PlainList items={area} /> : <p>The shop’s usual area.</p>}
      </OwnerSection>

      <OwnerSection title="Sam asks for">
        {collects.length ? <PlainList items={collects} /> : <p>Name, callback number, and what they need.</p>}
        <p className="own-note">Sam doesn’t book, quote prices, or text.</p>
      </OwnerSection>

      <OwnerSection title="This trial">
        <p className="own-trial">{daysLeft} of 7 days · {minutes} of 60 min</p>
        <div className="own-bar" role="img" aria-label={`${minutes} of 60 minutes used`}>
          <i style={{ width: `${minuteShare}%` }} />
        </div>
      </OwnerSection>

      <section className="own-pause">
        <div>
          <p>{isPaused ? "Sam is paused" : "Sam is answering"}</p>
          <p className="own-muted">On a real trial, you just turn off call forwarding.</p>
          {error ? <p className="own-error">{error}</p> : null}
        </div>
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
      </section>

      <OwnerSupport slug={slug} shop={shop} />

      <a className="own-cta" href="/receptionist#contact">Start your 7-day trial</a>
      <InstallPrompt />

      {confirm ? (
        <div className="own-sheet-back" onClick={() => setConfirm(false)}>
          <div
            className="own-sheet"
            role="alertdialog"
            aria-labelledby="pause-title"
            aria-describedby="pause-body"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="own-grab" aria-hidden="true" />
            <p id="pause-title">{isPaused ? "Turn Sam back on?" : "Pause Sam?"}</p>
            <p id="pause-body">{isPaused ? "Callers will hear this shop again." : "Callers will hear the Mountline demo line."}</p>
            <button type="button" className="own-sheet-go" disabled={pending} onClick={applyPause}>
              {isPaused ? "Turn Sam back on" : "Pause Sam"}
            </button>
            <button type="button" className="own-sheet-cancel" onClick={() => setConfirm(false)}>Cancel</button>
          </div>
        </div>
      ) : null}
    </main>
    {tour ? (
      <OwnerOnboarding
        slug={slug}
        owner={owner}
        shop={shop}
        asks={collects.slice(0, 4).join(", ")}
        onDone={() => setTour(false)}
      />
    ) : null}
    </>
  )
}

function StatusSlot({ live, paused }: { live: OwnerLive; paused: boolean }) {
  const signature = live ? `${live.startedAt}|${live.status}|${live.callerLast4 ?? ""}` : ""
  const [shown, setShown] = useState(live)
  const [phase, setPhase] = useState(live ? "in" : "idle")
  const [sig, setSig] = useState(signature)

  if (live && signature !== sig) {
    setSig(signature)
    setShown(live)
    setPhase("in")
  } else if (!live && phase === "in") {
    setSig("")
    setPhase("out")
  }

  useEffect(() => {
    if (phase !== "out") return
    const timeout = window.setTimeout(() => {
      setShown(null)
      setPhase("idle")
    }, 200)
    return () => window.clearTimeout(timeout)
  }, [phase])

  return (
    <div className="own-status">
      <ReadyRow paused={paused} />
      {shown ? <LiveCard live={shown} phase={phase} /> : null}
    </div>
  )
}

function ReadyRow({ paused }: { paused: boolean }) {
  return (
    <div className="own-ready">
      <p>{paused ? "Sam is paused" : "Sam is ready"}</p>
      <p className="own-muted">{paused ? "This line is paused" : "Answering this line"}</p>
    </div>
  )
}

function LiveCard({ live, phase }: { live: NonNullable<OwnerLive>; phase: string }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])
  const elapsed = Math.max(0, now - Date.parse(live.startedAt))
  const who = live.callerLast4 ? `···${live.callerLast4}` : "Unknown caller"
  const status = live.status === "starting" ? "Connecting" : "Taking the request"
  const clock = formatDuration(elapsed)
  return (
    <article className="own-live" data-phase={phase} aria-live="polite">
      <div>
        <p className="own-live-kicker"><i aria-hidden="true" />Sam is on a call</p>
        <p className="own-mono own-live-who">{who}</p>
        <p className="own-muted">{status}</p>
      </div>
      <p className="own-mono own-timer" key={clock}>{clock}</p>
    </article>
  )
}

function CallRow({ call }: { call: OwnerCallCard }) {
  const [open, setOpen] = useState(false)
  const when = formatWhen(call.at)
  const duration = call.durationMs != null ? formatDuration(call.durationMs) : ""
  const meta = [when, duration].filter(Boolean).join(" · ")
  return (
    <button type="button" className="own-call" data-open={open ? "true" : "false"} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
      <span className="own-summary">{call.summary}</span>
      <span className="own-meta">
        <span>{meta}</span>
        {call.sample ? <span className="own-sample">Sample</span> : null}
      </span>
    </button>
  )
}

function PlainList({ items }: { items: string[] }) {
  return (
    <ul className="own-list">
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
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
