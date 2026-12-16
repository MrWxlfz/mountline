"use client"

import { useState, useTransition, type FormEvent } from "react"
import { sendOwnerSupport } from "@/app/o/actions"
import { OwnerSection } from "@/components/owner/section"

const faqs = [
  {
    q: "What can Sam do?",
    a: "Sam answers the demo line, answers questions you save, and takes a message. Sam does not book, quote prices, or text.",
  },
  {
    q: "Why isn’t there a text?",
    a: "Texting waits on carrier registration. Until then, Sam takes the message and you call them back.",
  },
  {
    q: "How do I reach Mountline?",
    a: "Send a note here, or email hello@mountline.dev. A person reads it.",
  },
]

export function SupportPanel({
  slug,
  shop,
  notes,
}: {
  slug: string
  shop: string
  notes: { id: string; message: string; createdAt: string }[]
}) {
  const [thread, setThread] = useState(notes)
  const [text, setText] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [open, setOpen] = useState<number | null>(0)
  const [pending, startTransition] = useTransition()
  const mail = `mailto:hello@mountline.dev?subject=${encodeURIComponent(`${shop} · owner`)}`

  function submit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    startTransition(async () => {
      const result = await sendOwnerSupport(slug, text)
      if (!result.ok) {
        setError(result.error)
        return
      }
      setThread((current) => [{ id: `local-${Date.now()}`, message: text.trim(), createdAt: new Date().toISOString() }, ...current])
      setText("")
    })
  }

  const ordered = thread.slice().reverse()

  return (
    <>
      <p className="own-kicker">Support</p>
      <h1>Mountline</h1>
      <OwnerSection title="Notes">
        {ordered.length === 0 ? <p className="own-muted">No notes yet. We read what you send. Sam does not.</p> : (
          <div className="own-thread">
            {ordered.map((note) => (
              <div key={note.id} className="own-bubble">
                <b>You</b>
                <p>{note.message}</p>
                <p className="own-muted">{when(note.createdAt)}</p>
              </div>
            ))}
          </div>
        )}
        <form onSubmit={submit}>
          <textarea className="ml-area" value={text} maxLength={1000} rows={4} placeholder="What’s going on?" aria-label="Message" onChange={(event) => setText(event.target.value)} />
          {error ? <p className="own-error">{error}</p> : null}
          <button className="own-save" type="submit" disabled={pending || text.trim().length === 0}>{pending ? "Sending…" : "Send"}</button>
        </form>
      </OwnerSection>
      <OwnerSection title="Questions">
        <div className="own-faq">
          {faqs.map((item, index) => (
            <div key={item.q}>
              <button type="button" aria-expanded={open === index} onClick={() => setOpen(open === index ? null : index)}>
                <span>{item.q}</span>
                <span className="own-muted">{open === index ? "–" : "+"}</span>
              </button>
              {open === index ? <p>{item.a}</p> : null}
            </div>
          ))}
        </div>
      </OwnerSection>
      <OwnerSection title="Contact">
        <a className="own-mail" href={mail}>Email hello@mountline.dev</a>
      </OwnerSection>
    </>
  )
}

function when(iso: string) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ""
  return new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(date)
}
