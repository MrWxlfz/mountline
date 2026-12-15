"use client"

import Link from "next/link"
import { useMemo, useState, type CSSProperties } from "react"
import { formatDollars, monthlyMissedRevenueCents } from "@/lib/demo/calculator"
import { formatHours } from "@/lib/demo/hours"
import { maskLast4 } from "@/lib/demo/phones"
import { callsOnDay, formatCallTime, ownerFeed, ownerMetrics, type OwnerCall } from "@/lib/demo/sample-data"
import type { DemoProfile } from "@/lib/demo/schema"
import { Initials, inkOn } from "./initials"

type LiveRecord = Parameters<typeof ownerFeed>[0]["live"][number]

export function OwnerView({
  profileId,
  profile,
  live,
  nowIso,
}: {
  profileId: string
  profile: DemoProfile
  live: LiveRecord[]
  nowIso: string
}) {
  const [liveOnly, setLiveOnly] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(live[0]?.id ?? null)
  const now = useMemo(() => new Date(nowIso), [nowIso])
  const feed = useMemo(() => ownerFeed({ profile, profileId, live, now, liveOnly }), [profile, profileId, live, now, liveOnly])
  const selected = feed.find((call) => call.id === selectedId) ?? feed[0] ?? null
  const today = ownerMetrics(callsOnDay(feed, now, profile.timezone))
  const estimate = formatDollars(monthlyMissedRevenueCents(profile))

  return (
    <div className="dp-owner" style={{ "--brand": profile.brandColor, "--brand-ink": inkOn(profile.brandColor) } as CSSProperties}>
      <div className="dp-owner-rule" style={{ background: profile.brandColor }} />
      <div className="dp-owner-in">
        <header className="dp-owner-head">
          <div className="dp-owner-id">
            <Initials name={profile.businessName} color={profile.brandColor} size={52} />
            <div>
              <h1>{profile.businessName}</h1>
              <p className="dp-badge">Demo · sample data</p>
            </div>
          </div>
          <Link href={`/demo/${profileId}`} className="dp-exit">Exit</Link>
        </header>

        <section className="dp-metrics" aria-label="Today">
          <Metric label="Calls answered" value={String(today.answered)} note="Today" />
          <Metric label="Missed calls saved" value={String(today.missedSaved)} note="After hours or while the desk was busy" />
          <Metric label="Requests captured" value={String(today.requests)} note="Sent to the owner" />
          <Metric label="Estimated missed revenue" value={estimate} note="Your numbers, not a promise" />
        </section>

        <div className="dp-switch" role="group" aria-label="Which calls to show">
          <button type="button" className="dp-btn-line" data-on={!liveOnly} onClick={() => setLiveOnly(false)}>Sample + live</button>
          <button type="button" className="dp-btn-line" data-on={liveOnly} onClick={() => setLiveOnly(true)}>Live only</button>
        </div>

        <div className="dp-log">
          <div>
            {feed.length === 0 ? <p className="dp-note">No calls in this view yet.</p> : feed.map((call) => (
              <button key={call.id} type="button" className="dp-call" data-on={selected?.id === call.id} data-live={call.source === "live"} onClick={() => setSelectedId(call.id)}>
                <span className="dp-call-top">
                  <strong>{call.caller}</strong>
                  <time dateTime={call.at}>{formatCallTime(call.at, now, profile.timezone)}</time>
                </span>
                <span className="dp-help">{call.issue}</span>
                <span className="dp-call-meta">
                  {call.source === "live" ? <LiveMark /> : <span>Sample</span>}
                  <span>{urgencyLabel(call.urgency)}</span>
                  {call.afterHours ? <span>After hours</span> : null}
                </span>
              </button>
            ))}
          </div>
          {selected ? <CallDetail call={selected} /> : null}
        </div>

        <section style={{ marginTop: 28 }}>
          <h2>Hours and greeting</h2>
          <p>{formatHours(profile.hours, profile.timezone)}</p>
          <p className="dp-lock" style={{ marginTop: 12 }}>{profile.greeting}</p>
          <div className="dp-actions" style={{ marginTop: 12 }}>
            <Link href={`/demo/${profileId}`} className="dp-btn">Try it</Link>
          </div>
        </section>
      </div>
    </div>
  )
}

function Metric({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="dp-metric">
      <span>{label}</span>
      <b>{value}</b>
      <small>{note}</small>
    </div>
  )
}

function LiveMark() {
  return <span className="dp-live"><i aria-hidden="true" />Live</span>
}

function CallDetail({ call }: { call: OwnerCall }) {
  return (
    <article className="dp-detail">
      <p className="dp-detail-kicker">{call.source === "live" ? <LiveMark /> : "Sample"}</p>
      <h2>{call.caller}</h2>
      <p className="dp-summary">{call.summary}</p>
      <p className="dp-detail-status">
        <span>{urgencyLabel(call.urgency)}</span>
        {sentOutcome(call.outcome) ? <span className="dp-sent">{call.outcome}</span> : <span>{call.outcome}</span>}
      </p>
      <p className="dp-callback">Callback {maskLast4(call.callbackLast4)}</p>
      {call.extracted.length ? (
        <dl className="dp-extract">
          {call.extracted.map((item) => (
            <div key={item.label}>
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      <div className="dp-script">
        {call.transcript.map((turn, index) => (
          <div key={`${call.id}-${index}`} className={turn.role === "agent" ? "is-sam" : undefined}>
            <b>{turn.role === "agent" ? "Sam" : call.caller}</b>
            <p>{turn.text}</p>
          </div>
        ))}
      </div>
    </article>
  )
}

function sentOutcome(outcome: string) {
  return /sent/i.test(outcome)
}

function urgencyLabel(urgency: OwnerCall["urgency"]) {
  if (urgency === "urgent") return "Urgent"
  if (urgency === "soon") return "Soon"
  return "Routine"
}
