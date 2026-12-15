"use client"

import { useEffect, useRef, useState } from "react"
import type { RetellWebClient } from "retell-client-js-sdk"
import { finishDemoCall, startDemoCall } from "@/app/demo/actions"

type Turn = { role?: string; content?: string }
type Phase = "idle" | "connecting" | "live" | "ended" | "error"

export function WebCall({ profileId, configured }: { profileId: string; configured: boolean }) {
  const client = useRef<RetellWebClient | null>(null)
  const callIds = useRef<{ demoCallId: string; retellCallId: string } | null>(null)
  const turns = useRef<Turn[]>([])
  const [phase, setPhase] = useState<Phase>("idle")
  const [error, setError] = useState<string | null>(null)
  const [transcript, setTranscript] = useState<Turn[]>([])

  useEffect(() => {
    return () => {
      client.current?.stopCall()
    }
  }, [])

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
      web.on("call_started", () => setPhase("live"))
      web.on("call_ended", () => {
        if (client.current === web) client.current = null
        setPhase("ended")
      })
      web.on("update", (update: { transcript?: Turn[] }) => {
        const next = Array.isArray(update?.transcript) ? update.transcript.filter((turn) => turn?.content) : []
        turns.current = next
        setTranscript(next.slice(-12))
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
      <h2>Call from this screen</h2>
      <p>Sam uses the saved profile. The opening line says this is an AI and that the call is recorded.</p>
      <div className="dp-actions" style={{ marginTop: 12 }}>
        {live ? (
          <button type="button" className="dp-btn" onClick={() => { void hangUp().then(() => setPhase("ended")) }}>Hang up</button>
        ) : (
          <button type="button" className="dp-btn dp-btn-go" onClick={() => { void begin() }}>{phase === "ended" ? "Call again" : "Start call"}</button>
        )}
        <button type="button" className="dp-btn-line" disabled>Call their phone (coming soon)</button>
      </div>
      {error ? <p className="dp-error" style={{ marginTop: 12 }}>{error}</p> : null}
      {transcript.length ? (
        <div className="dp-transcript" style={{ marginTop: 12 }} aria-live="polite">
          {transcript.map((turn, index) => (
            <div key={`${index}-${turn.content}`} className={turn.role === "agent" ? "dp-turn agent" : "dp-turn"}>
              <b>{turn.role === "agent" ? "Sam" : "Caller"}</b>
              {turn.content}
            </div>
          ))}
        </div>
      ) : null}
    </section>
  )
}
