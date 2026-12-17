"use client"

import { useLayoutEffect, useId, useRef, type ReactNode } from "react"
import { X } from "lucide-react"

export type Direction = "daybreak" | "frequency"

export function Voice({ simple = false }: { simple?: boolean }) {
  const bars = <span className="wave-bars" aria-hidden="true"><i /><i /><i /><i /><i /></span>
  return simple ? bars : <span className="voice">{bars}</span>
}

// Native dialog gives keyboard trapping, Escape, background inertness and focus return.
export function Sheet({ children, title, dismiss }: { children: ReactNode; title: string; dismiss: () => void }) {
  const heading = useId()
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog ref={ref} aria-labelledby={heading} onCancel={dismiss} onClick={event => {
      if (event.target === event.currentTarget) dismiss()
    }}>
      <div className="studySheet">
        <div className="sheetTop">
          <h2 id={heading}>{title}</h2>
          <button type="button" className="iconBtn" onClick={dismiss} aria-label="Close"><X size={21} /></button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
