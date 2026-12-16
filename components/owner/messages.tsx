"use client"

import { useState, useTransition } from "react"
import { setOwnerLead } from "@/app/o/actions"
import { formatCallTime, type OwnerLead } from "@/lib/demo/sample-data"

export function MessagesPanel({
  slug,
  leads,
  doneIds,
  timeZone,
  nowIso,
}: {
  slug: string
  leads: OwnerLead[]
  doneIds: string[]
  timeZone: string
  nowIso: string
}) {
  const [done, setDone] = useState(doneIds)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const now = new Date(nowIso)

  function toggle(id: string) {
    const next = !done.includes(id)
    setError(null)
    setDone((current) => (next ? [id, ...current] : current.filter((item) => item !== id)))
    startTransition(async () => {
      const result = await setOwnerLead(slug, id, next)
      if (!result.ok) {
        setDone(doneIds)
        setError(result.error)
        return
      }
      setDone(result.doneIds)
    })
  }

  return (
    <>
      <p className="own-kicker">Messages</p>
      <h1>To call back</h1>
      <p className="own-muted">Sam doesn’t text. Callbacks from this line are here.</p>
      {error ? <p className="own-error">{error}</p> : null}
      {leads.length === 0 ? (
        <div className="own-empty">
          <p>No messages yet.</p>
          <p className="own-muted">When Sam takes a message, it lands here.</p>
        </div>
      ) : (
        <div>
          {leads.map((lead) => {
            const closed = done.includes(lead.id)
            return (
              <div key={lead.id} className="own-row" data-done={closed ? "true" : "false"} style={closed ? { opacity: 0.55 } : undefined}>
                <span className="own-row-top">
                  <strong>{lead.caller}</strong>
                  <span className="own-muted">{closed ? "Done" : "Open"}</span>
                </span>
                <span>{lead.detail}</span>
                <span className="own-meta">
                  <span>{formatCallTime(lead.at, now, timeZone)}</span>
                  <button type="button" className="own-textbtn" disabled={pending} onClick={() => toggle(lead.id)}>
                    {closed ? "Mark open" : "Mark done"}
                  </button>
                </span>
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}
