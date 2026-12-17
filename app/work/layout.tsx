"use client"

import { MotionConfig } from "framer-motion"
import { useRef, type ReactNode } from "react"
import "./concept.css"

export default function ConceptLayout({ children }: { children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  return <MotionConfig reducedMotion="user">
    <div className="conceptSite" onClick={event => {
      if (!(event.target instanceof Element) || !event.target.closest('a[href="#concept-info"], [data-concept-action]')) return
      event.preventDefault()
      dialog.current?.showModal()
    }}>
      {children}
      <dialog ref={dialog} id="concept-info" aria-labelledby="concept-title">
        <h2 id="concept-title">You’re exploring a concept.</h2>
        <p>Calls, directions and bookings are examples. Nothing was sent or booked.</p>
        <form method="dialog"><button>Keep exploring</button><a href="/work">All projects</a></form>
      </dialog>
    </div>
  </MotionConfig>
}
