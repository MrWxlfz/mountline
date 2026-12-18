"use client"

import { useEffect, useRef, useState } from "react"
import type { RetellWebClient } from "retell-client-js-sdk"
import { finishDemoCall, startDemoCall } from "@/app/demo/actions"

type Turn = { role?: string; content?: string; at?: number }
type Phase = "idle" | "connecting" | "live" | "ended" | "error"

export function WebCall({
  profileId,
  configured,
  preview,
}: {
  profileId: string
  configured: boolean
  preview?: { role: "agent" | "caller"; text: string }[] | null
}) {
  const client = useRef<RetellWebClient | null>(null)
  const callIds = useRef<{ demoCallId: string; retellCallId: string } | null>(null)
  const turns = useRef<Turn[]>([])
  const started = useRef<number | null>(null)
  const seedSeconds = useRef(preview?.length ? 42 : 0)
  const [phase, setPhase] = useState<Phase>(preview?.length ? "live" : "idle")
  const [error, setError] = useState<string | null>(null)
  const [transcript, setTranscript] = useState<Turn[]>(() =>
    preview?.map((turn, index) => ({ role: turn.role, content: turn.text, at: index * 7 })) ?? [],
  )
  const [elapsed, setElapsed] = useState(preview?.length ? 42 : 0)
  const [callLabel, setCallLabel] = useState<string | null>(null)

  useEffect(() => {
    return () => {
      client.current?.stopCall()
    }
  }, [])

  useEffect(() => {
    if (phase !== "live") return
    if (started.current == null) started.current = Date.now() - seedSeconds.current * 1000
    const timer = window.setInterval(() => {
      if (started.current == null) return
      setElapsed(Math.max(0, Math.floor((Date.now() - started.current) / 1000)))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [phase])

  async function hangUp() {
    const current = client.current
    const ids = callIds.current
    client.current = null
    current?.stopCall()
    if (ids) {
      await finishDemoCall(
        ids.demoCallId,
        ids.retellCallId,
        turns.current.map((turn) => ({ role: turn.role === "agent" ? "agent" : "caller", content: turn.content ?? "" })),
      )
    }
    callIds.current = null
  }

  async function begin() {
    setError(null)
    if (!configured) {
      setPhase("error")
      setError("Web calls aren't configured yet. Add the demo portal agent id, then try again.")
      return
    }
    setPhase("connecting")
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      stream.getTracks().forEach((track) => track.stop())
    } catch {
      setPhase("error")
      setError("The browser blocked the microphone. Allow mic access, then try again.")
      return
    }
    const ticket = await startDemoCall(profileId)
    if (!ticket.ok) {
      setPhase("error")
      setError(ticket.error)
      return
    }
    try {
      const { RetellWebClient } = await import("retell-client-js-sdk")
      const web = new RetellWebClient()
      client.current = web
      callIds.current = { demoCallId: ticket.data.demoCallId, retellCallId: ticket.data.callId }
      setCallLabel(shortCallId(ticket.data.callId))
      started.current = Date.now()
      setElapsed(0)
      web.on("call_started", () => setPhase("live"))
      web.on("call_ended", () => {
        if (client.current === web) client.current = null
        setPhase("ended")
      })
      web.on("update", (update: { transcript?: Turn[] }) => {
        const next = Array.isArray(update?.transcript) ? update.transcript.filter((turn) => turn?.content) : []
        const stamped = stampTurns(turns.current, next, started.current ?? Date.now())
        turns.current = stamped
        setTranscript(stamped.slice(-12))
      })
      web.on("error", () => {
        setError("The call dropped. Try again.")
        void hangUp()
        setPhase("error")
      })
      await web.startCall({
        accessToken: ticket.data.accessToken,
        callId: ticket.data.callId,
        ...(ticket.data.transport ? { transport: ticket.data.transport } : {}),
        ...(ticket.data.iceServers.length ? { iceServers: ticket.data.iceServers as RTCIceServer[] } : {}),
      })
    } catch {
      await hangUp()
      setPhase("error")
      setError("Couldn't connect the call. Check the connection and try again.")
    }
  }

  const live = phase === "live" || phase === "connecting"

  return (
    <section>
      <div className="dp-run-head">
        <h2>Call from this screen</h2>
        {phase === "live" ? (
          <span className="dp-live"><i aria-hidden="true" />{preview ? "Fictional preview" : "Live"} <span className="dp-mono">{clock(elapsed)}</span></span>
        ) : phase === "connecting" ? (
          <span className="dp-status"><i className="dp-dot" data-tone="idle" aria-hidden="true" />Connecting</span>
        ) : null}
      </div>
      <p>Sam uses the saved profile. The opening line says this is an AI and that the call is recorded.</p>
      {callLabel ? <p className="dp-mono dp-callid">{callLabel}</p> : null}
      <div className="dp-actions">
        {live ? (
          <button type="button" className="dp-btn-line" onClick={() => { void hangUp().then(() => setPhase("ended")) }}>Hang up</button>
        ) : (
          !configured ? <p role="status">Browser calling is unavailable. Check the demo agent in Connections.</p> :
          <button type="button" className="dp-btn" onClick={() => { void begin() }}>{phase === "ended" ? "Call again" : "Start call"}</button>
        )}
      </div>
      {error ? <p className="dp-error">{error}</p> : null}
      {transcript.length ? (
        <div className="dp-transcript" aria-live="polite">
          {transcript.map((turn, index) => (
            <div key={`${index}-${turn.content}`} className="dp-line">
              <span className="dp-mono">{clock(turn.at ?? 0)}</span>
              <b>{turn.role === "agent" ? "Sam" : "Caller"}</b>
              <p>{turn.content}</p>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  )
}

function stampTurns(previous: Turn[], next: Turn[], startedAt: number) {
  const known = new Map(previous.filter((turn) => turn.content).map((turn) => [turn.content as string, turn.at ?? 0]))
  const elapsed = Math.max(0, Math.floor((Date.now() - startedAt) / 1000))
  return next.map((turn) => ({
    role: turn.role,
    content: turn.content,
    at: known.get(turn.content ?? "") ?? elapsed,
  }))
}

function clock(seconds: number) {
  const safe = Math.max(0, seconds)
  return `${String(Math.floor(safe / 60)).padStart(2, "0")}:${String(safe % 60).padStart(2, "0")}`
}

function shortCallId(id: string) {
  if (id.length <= 12) return id
  return `${id.slice(0, 10)}…`
}
