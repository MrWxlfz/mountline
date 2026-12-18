"use client"

import { useState } from "react"
import { ArrowUpRight, Clock3, Globe2, MapPin, Phone } from "lucide-react"
import { site } from "@/content/site"
import { greeting } from "./examples"
import { Sheet, Voice } from "./shared"

export function CallDemo({ label = "Call the demo" }: { label?: string }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button id="hear" className="action" onClick={() => setOpen(true)} aria-haspopup="dialog"><Phone size={17} />{label}</button>
      {open && <Sheet title="Call Sam" dismiss={() => setOpen(false)}>
        <div className="dial">
          <Voice />
          <h3>Try a call to North Texas Air.</h3>
          <p>You’ll talk to an AI receptionist for a fictional HVAC business. I record demo calls to review and improve Sam.</p>
          <p>Try asking about a broken AC. Use made-up details to protect your privacy. Sam takes messages but can’t book a visit, quote a price or take payment.</p>
          <a className="action" href={site.sam.tel}><Phone size={17} />Call {site.sam.number}</a>
          <a className="textLink" href="/privacy">How I handle your information <ArrowUpRight size={16} /></a>
        </div>
      </Sheet>}
    </>
  )
}

export function BakerySwitch({ initialGoogle = false }: { initialGoogle?: boolean }) {
  const [google, toggle] = useState(initialGoogle)
  return (
    <figure className="bakeryScene">
      <div role="group" aria-label="Bakery example" className="switcher">
        <button aria-pressed={!google} onClick={() => toggle(false)}><Globe2 size={16} />Website</button>
        <button aria-pressed={google} onClick={() => toggle(true)}><MapPin size={16} />Google profile</button>
      </div>
      {google ? <div className="bakeryProfile" key="profile">
        <div className="croissants" />
        <div>
          <strong>Oak &amp; Ember Bakery</strong>
          <span>Bakery · Keller, TX</span>
          <p><Clock3 size={16} />Open until 3 PM</p>
          <p><MapPin size={16} />214 Main Street</p>
        </div>
      </div> : <div className="bakeryPage" key="site">
        <div className="bakeryTitle">
          <b>Oak &amp; Ember</b>
          <span>Fresh bread,<br /><em>every</em><br />morning.</span>
          <small>KELLER, TEXAS</small>
        </div>
        <div className="croissants" />
      </div>}
      <figcaption>Oak &amp; Ember is a fictional bakery.</figcaption>
    </figure>
  )
}

export function Details() {
  return (
    <div className="answers" id="faq">
      {[
        ["What does Sam say when someone calls?", `On the demo line, a greeting might sound like “${greeting}”`],
        ["What can Sam handle?", "Sam answers questions using details you approve, takes messages and can transfer calls. You handle bookings, quotes and payments. Sam can’t text callers."],
        ["Do callers know Sam is AI?", "Yes. Sam identifies itself as an AI receptionist and discloses recording. I review recorded demo and trial calls to improve Sam."],
        ["How does early access work?", "I’ll walk you through call forwarding on your existing number. You can try Sam free for 7 days or 60 call minutes, whichever comes first. Turn off forwarding to switch back. I’ll get your written approval before charging anything."],
        ["What if I need help?", "You can turn off forwarding at any time. For help with setup or a call, email me at hello@mountline.dev."],
      ].map(([title, answer]) => <details key={title}><summary>{title}<span aria-hidden="true" /></summary><p>{answer}</p></details>)}
    </div>
  )
}
