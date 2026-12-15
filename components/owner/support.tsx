"use client"

import { useState, useTransition, type FormEvent } from "react"
import { sendOwnerSupport } from "@/app/o/actions"
import { OwnerSection } from "@/components/owner/section"

export function OwnerSupport({ slug, shop }: { slug: string; shop: string }) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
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
      setSent(true)
      setText("")
    })
  }

  return (
    <OwnerSection title="Mountline">
      <button type="button" className="own-quiet" onClick={() => { setOpen(true); setSent(false) }}>
        <span>Contact Mountline</span>
        <span className="own-muted">A note to the studio</span>
      </button>
      {open ? (
        <div className="own-sheet-back" onClick={() => setOpen(false)}>
          <div className="own-sheet" role="dialog" aria-labelledby="support-title" onClick={(event) => event.stopPropagation()}>
            <div className="own-grab" aria-hidden="true" />
            <p id="support-title">Contact Mountline</p>
            <p className="own-muted">We read these. Sam does not.</p>
            {sent ? <p className="own-support-sent">Sent. We’ll see it.</p> : (
              <form onSubmit={submit}>
                <textarea
                  className="own-note-box"
                  value={text}
                  maxLength={1000}
                  rows={4}
                  placeholder="What’s going on?"
                  aria-label="Message"
                  onChange={(event) => setText(event.target.value)}
                />
                {error ? <p className="own-error">{error}</p> : null}
                <button className="own-sheet-go" type="submit" disabled={pending || text.trim().length === 0}>{pending ? "Sending…" : "Send"}</button>
              </form>
            )}
            <a className="own-mail" href={mail}>Email hello@mountline.dev</a>
            <button type="button" className="own-sheet-cancel" onClick={() => setOpen(false)}>Close</button>
          </div>
        </div>
      ) : null}
    </OwnerSection>
  )
}
