"use client"

import { useEffect, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { MountlineMark } from "@/components/brand/wordmark"
import { AccountPanel } from "@/components/owner/account"
import { OwnerBoot } from "@/components/owner/boot"
import { CallsPanel } from "@/components/owner/calls"
import { MessagesPanel } from "@/components/owner/messages"
import { onboardingKey, OwnerOnboarding } from "@/components/owner/onboarding"
import { SettingsPanel, type ReceptionistDraft } from "@/components/owner/settings"
import { SupportPanel } from "@/components/owner/support"
import { Aurora } from "@/components/surface/aurora"
import type { HoursRow } from "@/lib/demo/hours"
import { formatDuration } from "@/lib/demo/owner-copy"
import { formatCallTime, todayGlance, weekBars, type OwnerCall, type OwnerLead } from "@/lib/demo/sample-data"

export type OwnerLive = {
  startedAt: string
  status: string
  callerLast4: string | null
} | null

const tabs = [
  ["home", "Home"],
  ["calls", "Calls"],
  ["messages", "Leads"],
  ["receptionist", "Sam"],
  ["support", "Help"],
  ["account", "You"],
] as const

type Tab = (typeof tabs)[number][0]

export function OwnerDesk({
  slug,
  greeting,
  owner,
  shop,
  city,
  paused,
  live,
  calls,
  leads,
  hours,
  settings,
  notes,
  doneIds,
  minutes,
  daysLeft,
  asks,
  timeZone,
  nowIso,
  initialTab,
  initialCall,
}: {
  slug: string
  greeting: string
  owner: string
  shop: string
  city: string
  paused: boolean
  live: OwnerLive
  calls: OwnerCall[]
  leads: OwnerLead[]
  hours: HoursRow[]
  settings: ReceptionistDraft
  notes: { id: string; message: string; createdAt: string }[]
  doneIds: string[]
  minutes: number
  daysLeft: number
  asks: string
  timeZone: string
  nowIso: string
  initialTab: Tab
  initialCall: string | null
}) {
  const [tab, setTab] = useState<Tab>(initialTab)
  const [callId, setCallId] = useState<string | null>(initialCall)
  const [currentLive, setCurrentLive] = useState(live)
  const [tour, setTour] = useState<boolean | null>(null)
  const router = useRouter()
  if (tour === null && typeof window !== "undefined") {
    let show = false
    try {
      show = localStorage.getItem(onboardingKey(slug)) !== "1"
    } catch {
      show = false
    }
    setTour(show)
  }

  useEffect(() => {
    let stop = false
    async function tick() {
      try {
        const response = await fetch(`/o/${slug}/live`, { cache: "no-store" })
        if (!response.ok || stop) return
        const body = (await response.json()) as { live: OwnerLive }
        if (!stop) setCurrentLive(body.live)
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

  useEffect(() => {
    router.prefetch("/receptionist")
  }, [router])

  function scrollTop() {
    window.scrollTo(0, 0)
  }

  function show(id: Tab) {
    setTab(id)
    if (id !== "calls") setCallId(null)
    scrollTop()
  }

  function openCall(id: string) {
    setCallId(id)
    setTab("calls")
    scrollTop()
  }

  return (
    <div className="own-app">
      <OwnerBoot />
      <aside className="own-side">
        <MountlineMark className="own-mark" />
        <p className="own-side-shop">
          <strong>{shop}</strong>
          <span className="own-muted">Demo</span>
        </p>
        {tabs.map(([id, label]) => (
          <button key={id} type="button" data-on={tab === id} onClick={() => show(id)}>{label}</button>
        ))}
        <p className="own-side-foot">Sam answers calls and takes messages.</p>
      </aside>
      <div className="own-main">
        <main className="own" data-owner-home="" data-wide={tab === "calls" || tab === "receptionist" ? "true" : undefined} data-tab={tab}>
          {tab === "home" ? (
            <HomePanel
              greeting={greeting}
              shop={shop}
              live={currentLive}
              paused={paused}
              calls={calls}
              timeZone={timeZone}
              nowIso={nowIso}
              onOpen={openCall}
            />
          ) : null}
          {tab === "calls" ? (
            <CallsPanel calls={calls} timeZone={timeZone} nowIso={nowIso} selectedId={callId} onSelect={(id) => { setCallId(id); scrollTop() }} />
          ) : null}
          {tab === "messages" ? <MessagesPanel slug={slug} leads={leads} doneIds={doneIds} timeZone={timeZone} nowIso={nowIso} /> : null}
          {tab === "receptionist" ? <SettingsPanel slug={slug} initial={settings} paused={paused} /> : null}
          {tab === "support" ? <SupportPanel slug={slug} shop={shop} notes={notes} /> : null}
          {tab === "account" ? (
            <AccountPanel slug={slug} shop={shop} city={city} hours={hours} daysLeft={daysLeft} minutes={minutes} />
          ) : null}
        </main>
      </div>
      <nav className="own-tabbar" aria-label="Sections">
        {tabs.map(([id, label]) => (
          <button key={id} type="button" data-on={tab === id} onClick={() => show(id)}>{label}</button>
        ))}
      </nav>
      {tour ? (
        <OwnerOnboarding slug={slug} owner={owner} shop={shop} asks={asks} onDone={() => setTour(false)} />
      ) : null}
    </div>
  )
}

function HomePanel({
  greeting,
  shop,
  live,
  paused,
  calls,
  timeZone,
  nowIso,
  onOpen,
}: {
  greeting: string
  shop: string
  live: OwnerLive
  paused: boolean
  calls: OwnerCall[]
  timeZone: string
  nowIso: string
  onOpen: (id: string) => void
}) {
  const now = new Date(nowIso)
  const finished = calls.filter((call) => call.source !== "live")
  const glance = todayGlance(finished, now, timeZone)
  const bars = weekBars(finished, now, timeZone)
  const max = Math.max(1, ...bars.map((bar) => bar.count))
  const recent = calls.filter((call) => call.source !== "live").slice(0, 3)
  return (
    <>
      <header className="own-hero">
        <Aurora wash />
        <p className="own-kicker">Demo</p>
        <p className="own-hello">{greeting}</p>
        <h1>{shop}</h1>
      </header>
      <StatusSlot live={live} paused={paused} />
      <section className="own-glance" aria-label="Today">
        <div><span>Calls answered</span><b className="own-mono">{glance.answered}</b></div>
        <div><span>Missed calls saved</span><b className="own-mono">{glance.missedSaved}</b></div>
        <div><span>After hours</span><b className="own-mono">{glance.afterHours}</b></div>
        <div><span>Average length</span><b className="own-mono">{glance.averageMs ? formatDuration(glance.averageMs) : "–"}</b></div>
      </section>
      <section className="own-block">
        <h2>Last 7 days</h2>
        <div className="own-chart" role="img" aria-label="Calls over the last 7 days">
          {bars.map((bar) => (
            <div key={bar.key}>
              <i data-today={bar.today ? "true" : "false"} style={{ height: bar.count === 0 ? 4 : Math.max(12, Math.round((bar.count / max) * 72)) }} />
              <span>{bar.label}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="own-block">
        <h2>Recent</h2>
        {recent.length === 0 ? <p className="own-muted">No calls yet.</p> : recent.map((call) => (
          <button key={call.id} type="button" className="own-row" onClick={() => onOpen(call.id)}>
            <span className="own-row-top">
              <strong>{call.caller}</strong>
              <span className="own-muted">{formatCallTime(call.at, now, timeZone)}</span>
            </span>
            <span className="own-muted">{call.summary}</span>
          </button>
        ))}
      </section>
    </>
  )
}

function StatusSlot({ live, paused }: { live: OwnerLive; paused: boolean }) {
  const signature = live ? `${live.startedAt}|${live.status}|${live.callerLast4 ?? ""}` : ""
  const [shown, setShown] = useState(live)
  const [phase, setPhase] = useState(live ? "in" : "idle")
  const [sig, setSig] = useState(signature)
  const [, startTransition] = useTransition()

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
      startTransition(() => {
        setShown(null)
        setPhase("idle")
      })
    }, 200)
    return () => window.clearTimeout(timeout)
  }, [phase])

  return (
    <div className="own-status">
      <div className="own-ready">
        <p>{paused ? "Sam is paused" : "Sam is ready"}</p>
        <p className="own-muted">{paused ? "This line is paused" : "Answering this line"}</p>
      </div>
      {shown ? <LiveCard live={shown} phase={phase} /> : null}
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
      <Aurora wash />
      <div>
        <p className="own-live-kicker"><i aria-hidden="true" />Sam is on a call</p>
        <p className="own-mono own-live-who">{who}</p>
        <p className="own-muted">{status}</p>
      </div>
      <p className="own-mono own-timer" key={clock}>{clock}</p>
    </article>
  )
}
