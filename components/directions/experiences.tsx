"use client"

import { useState } from "react"
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronRight, Clock3, Globe2, MapPin, Menu, Phone, PhoneIncoming, Store } from "lucide-react"
import { site } from "@/content/site"
import { firstCall, greeting } from "./examples"
import { Sheet, Voice, type Direction } from "./shared"
import { Ridge } from "./ridge"

export function MenuButton({ direction }: { direction: Direction }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button className="iconBtn mobileMenu" aria-label="Open navigation" aria-haspopup="dialog" onClick={() => setOpen(true)}><Menu /></button>
      {open && <Sheet title="Mountline" dismiss={() => setOpen(false)}>
        <nav aria-label="Mobile" className="sheetLinks">
          {[
            ["Meet Sam", "#sam"], ["Websites & Google", "#websites"], ["About Luke", "#about"],
            ["Example client app", `/directions/${direction}/overview`], ["Mountline ID", "/id"], ["Talk to Luke", "/contact"],
          ].map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}<ChevronRight size={18} /></a>)}
        </nav>
      </Sheet>}
    </>
  )
}

export function CallDemo({ label = "Call the demo" }: { label?: string }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button className="action" onClick={() => setOpen(true)} aria-haspopup="dialog"><Phone size={17} />{label}</button>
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

export function StreetSigns() {
  return (
    <div className="streetSigns">
      <a href="#websites" aria-label="Explore a sample bakery website"><span><Store size={18} /></span><b>Bakery website</b></a>
      <a href="#sam" aria-label="See how Sam answers a repair call"><span><PhoneIncoming size={18} /></span><b>AC repair call</b></a>
    </div>
  )
}

export function Conversation() {
  const [showNote, change] = useState(false)
  return (
    <div className="conversation">
      <div className="switcher" role="group" aria-label="Example call view">
        <button aria-pressed={!showNote} onClick={() => change(false)}>Conversation</button>
        <button aria-pressed={showNote} onClick={() => change(true)}>Callback note</button>
      </div>
      <div className="chatWindow">
        <div className="contactLine"><Voice /><div><strong>North Texas Air</strong><small>Fictional call · Sam, AI receptionist</small></div></div>
        <div aria-live="polite" className="chatContent">
          {showNote ? <div key="note" className="callNote">
            <strong>{firstCall.name}</strong><p>{firstCall.summary}</p>
            <span className="inline"><Clock3 size={16} />{firstCall.best}</span>
            <span className="inline"><MapPin size={16} />{firstCall.area}, TX</span>
          </div> : <div className="bubbles" key="chat">
            <p>{firstCall.question}</p><p>{firstCall.answer}</p><p>{firstCall.reply}</p>
          </div>}
        </div>
        <button type="button" className="chatNext" onClick={() => change(!showNote)}>
          {showNote ? <><ArrowLeft size={16} />Back to conversation</> : <>See what the owner gets<ArrowRight size={16} /></>}
        </button>
      </div>
    </div>
  )
}

const scenes = [
  { step: "The call", label: "Maya · Caller", quote: firstCall.question },
  { step: "The answer", label: "Sam · AI receptionist", quote: firstCall.answer },
  { step: "The callback", label: "Note for the owner", quote: "Maya Rivera · Keller. The AC is blowing warm air. Call back before noon about a repair visit." },
]

export function CallStory() {
  const [current, select] = useState(0)
  const scene = scenes[current]
  return (
    <div className="callStory" aria-label="Fictional call walkthrough" role="group">
      <Ridge stage={[1, 0, 2][current]} />
      <div className="storyControls">
        <div className="storyText" aria-live="polite" aria-atomic="true">
          <div key={current}>
            <div className="inline">{current === 0 ? <PhoneIncoming size={16} /> : current === 1 ? <Voice simple /> : <Check size={16} />}{scene.label}</div>
            <p>{current === 2 ? scene.quote : `“${scene.quote}”`}</p>
          </div>
        </div>
        <div className="storyTrack">
          <span>Fictional example</span>
          <div className="storySteps">
            {scenes.map(({ step }, i) => <button key={step} aria-label={step} aria-pressed={current === i} onClick={() => select(i)}><span /></button>)}
          </div>
          <button type="button" className="iconBtn" aria-label="Previous step" onClick={() => select((current + 2) % 3)}><ArrowLeft size={17} /></button>
          <button type="button" className="iconBtn" aria-label="Next step" onClick={() => select((current + 1) % 3)}><ArrowRight size={17} /></button>
        </div>
      </div>
    </div>
  )
}

export function BakerySwitch() {
  const [google, toggle] = useState(false)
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
    <div className="answers">
      {[
        ["What does Sam say when someone calls?", `On the demo line, a greeting might sound like “${greeting}”`],
        ["What can Sam handle?", "Sam answers questions using details you approve, takes messages and can transfer calls. You handle bookings, quotes and payments. Sam can’t text callers."],
        ["How does early access work?", "I’ll walk you through call forwarding on your existing number. You can try Sam free for 7 days or 60 call minutes, whichever comes first. Turn off forwarding to switch back. I’ll get your written approval before charging anything."],
      ].map(([title, answer]) => <details key={title}><summary>{title}<span aria-hidden="true" /></summary><p>{answer}</p></details>)}
    </div>
  )
}
