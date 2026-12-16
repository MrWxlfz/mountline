"use client"

import { useState } from "react"
import { formatDuration } from "@/lib/demo/owner-copy"
import { formatCallTime, kindLabels, type OwnerCall } from "@/lib/demo/sample-data"

export function CallsPanel({
  calls,
  timeZone,
  nowIso,
  selectedId,
  onSelect,
}: {
  calls: OwnerCall[]
  timeZone: string
  nowIso: string
  selectedId: string | null
  onSelect: (id: string | null) => void
}) {
  const now = new Date(nowIso)
  const selected = calls.find((call) => call.id === selectedId) ?? null
  if (selected) {
    return <CallDetail call={selected} now={now} timeZone={timeZone} onBack={() => onSelect(null)} />
  }
  return (
    <>
      <p className="own-kicker">Calls</p>
      <h1>This line</h1>
      {calls.length === 0 ? (
        <div className="own-empty">
          <p>No calls yet.</p>
          <p className="own-muted">When someone rings this line, the call shows up here.</p>
        </div>
      ) : (
        <div>
          {calls.map((call) => (
            <button key={call.id} type="button" className="own-row" onClick={() => onSelect(call.id)}>
              <span className="own-row-top">
                <strong>{call.caller}</strong>
                <span className="own-mono own-muted">{call.durationMs ? formatDuration(call.durationMs) : ""}</span>
              </span>
              <span>{kindLabels[call.kind]}</span>
              <span className="own-meta">
                <span>{formatCallTime(call.at, now, timeZone)}</span>
                {call.source === "live" ? <span>Live</span> : null}
                {call.source === "sample" ? <span className="own-sample">Sample</span> : null}
              </span>
            </button>
          ))}
        </div>
      )}
    </>
  )
}

function CallDetail({
  call,
  now,
  timeZone,
  onBack,
}: {
  call: OwnerCall
  now: Date
  timeZone: string
  onBack: () => void
}) {
  const [note, setNote] = useState(false)
  return (
    <article className="own-detail">
      <button type="button" className="own-back" onClick={onBack}>Back</button>
      <p className="own-kicker">
        {call.source === "live" ? "Live" : call.source === "sample" ? "Sample" : "This line"}
        {call.afterHours ? " · After hours" : ""}
      </p>
      <h2>{call.caller}</h2>
      <p className="own-muted">{kindLabels[call.kind]} · {formatCallTime(call.at, now, timeZone)}</p>
      <p className="own-summary">{call.summary}</p>
      <Playback durationMs={call.durationMs} onPlay={() => setNote(true)} />
      {note ? <p className="own-muted">No recording on this demo.</p> : null}
      <div className="own-script">
        {call.transcript.map((turn, index) => (
          <div key={`${call.id}-${index}`}>
            <b>{turn.role === "agent" ? "Sam" : call.caller}</b>
            <p>{turn.text}</p>
          </div>
        ))}
      </div>
    </article>
  )
}

function Playback({ durationMs, onPlay }: { durationMs: number | null; onPlay: () => void }) {
  const total = durationMs ? formatDuration(durationMs) : "0:00"
  return (
    <div className="own-play">
      <button type="button" aria-label="Play" onClick={onPlay}>
        <svg viewBox="0 0 12 14" width="12" height="14" aria-hidden="true">
          <path d="M1 1.2v11.6L11 7 1 1.2z" fill="currentColor" />
        </svg>
      </button>
      <div className="own-track" />
      <span className="own-mono own-muted">0:00 / {total}</span>
    </div>
  )
}
