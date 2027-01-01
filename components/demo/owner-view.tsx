"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { MountlineMark } from "@/components/brand/wordmark"
import { Appearance, useAppearance } from "@/components/mountline/appearance"
import { formatHours } from "@/lib/demo/hours"
import { maskLast4 } from "@/lib/demo/phones"
import { formatCallTime, ownerFeed, type OwnerCall } from "@/lib/demo/sample-data"
import type { DemoProfile } from "@/lib/demo/schema"
import { Initials } from "./initials"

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
  const { preference, dark } = useAppearance()
  return (
    <div className="dp-app" data-preference={preference} data-dark={dark}>
      <header className="dp-top">
        <div className="dp-frame dp-bar dp-ownerbar">
          <div className="dp-ident">
            <Initials name={profile.businessName} color={profile.brandColor} size={28} />
            <div>
              <h1>{profile.businessName}</h1>
              <p className="dp-quiet">Demo · sample data</p>
            </div>
          </div>
          <div className="dp-pagehead-actions">
            <span className="dp-powered">
              <span className="dp-powered-mark"><MountlineMark strokeWidth={1.75} /></span>
              Powered by Mountline
            </span>
            <Appearance />
            <Link href={`/demo/${profileId}`} className="dp-btn-ghost">Try it</Link>
            <Link href={`/demo/${profileId}`} className="dp-btn-ghost">Exit</Link>
          </div>
        </div>
      </header>
      <div className="dp-frame dp-main">

      <p className="dp-note">Sample calls are fictional. Live calls from this demo appear in the same list.</p>

      <div className="dp-switch" role="group" aria-label="Which calls to show">
        <button type="button" data-on={!liveOnly} onClick={() => setLiveOnly(false)}>Sample + live</button>
        <button type="button" data-on={liveOnly} onClick={() => setLiveOnly(true)}>Live only</button>
      </div>

      <div className="dp-split">
        <div className="dp-calls" role="table" aria-label="Calls">
          <div className="dp-chead" role="row">
            <span>Caller</span>
            <span>Reason</span>
            <span>Outcome</span>
            <span>Time</span>
          </div>
          {feed.length === 0 ? <p className="dp-note">No calls in this view yet.</p> : feed.map((call) => (
            <button key={call.id} type="button" className="dp-crow" role="row" data-on={selected?.id === call.id} data-live={call.source === "live"} onClick={() => setSelectedId(call.id)}>
              <span className="dp-caller">
                {call.source === "live" ? <i className="dp-dot" data-tone="ok" aria-hidden="true" /> : <i className="dp-dot" data-tone={call.urgency === "routine" ? "idle" : "wait"} aria-hidden="true" />}
                <strong>{call.caller}</strong>
                {call.source === "live" ? <span className="dp-live">Live</span> : null}
              </span>
              <span>{call.issue}</span>
              <span>{call.outcome}</span>
              <time className="dp-mono" dateTime={call.at}>{formatCallTime(call.at, now, profile.timezone)}</time>
            </button>
          ))}
        </div>
        {selected ? <CallDetail call={selected} /> : null}
      </div>

      <section className="dp-card dp-card-pad">
        <h2>Hours and greeting</h2>
        <p>{formatHours(profile.hours)}</p>
        <p className="dp-lock">{profile.greeting}</p>
      </section>
      </div>
    </div>
  )
}

function CallDetail({ call }: { call: OwnerCall }) {
  return (
    <article className="dp-detail">
      <p className="dp-detail-kicker">
        {call.source === "live" ? <span className="dp-live"><i aria-hidden="true" />Live</span> : "Sample"}
        {call.afterHours ? <span>After hours</span> : null}
      </p>
      <h2>{call.caller}</h2>
      <p className="dp-summary">{call.summary || "No summary is available for this call."}</p>
      <dl className="dp-meta">
        <dt>Urgency</dt>
        <dd>{urgencyLabel(call.urgency)}</dd>
        <dt>Outcome</dt>
        <dd className={sentOutcome(call.outcome) ? "dp-sent" : undefined}>{call.outcome}</dd>
        <dt>Callback</dt>
        <dd className="dp-mono">{maskLast4(call.callbackLast4)}</dd>
      </dl>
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
