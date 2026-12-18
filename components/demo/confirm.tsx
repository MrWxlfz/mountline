"use client"

import { useEffect, useId, useRef } from "react"

export function Confirm({
  title,
  description,
  action,
  cancel,
  proceed,
  pending = false,
}: {
  title: string
  description: string
  action: string
  cancel: () => void
  proceed: () => void
  pending?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const node = ref.current!
    node.showModal()
    return () => node.close()
  }, [])
  return (
    <dialog
      className="mc-confirm"
      ref={ref}
      aria-labelledby={id}
      aria-describedby={id + "-detail"}
      onCancel={(event) => {
        event.preventDefault()
        if (!pending) cancel()
      }}
    >
      <h2 id={id}>{title}</h2>
      <p id={id + "-detail"}>{description}</p>
      <div className="dp-actions">
        <button className="dp-btn-line" type="button" onClick={cancel} disabled={pending}>
          Cancel
        </button>
        <button className="dp-btn" type="button" onClick={proceed} disabled={pending}>
          {pending ? "Working…" : action}
        </button>
      </div>
    </dialog>
  )
}
