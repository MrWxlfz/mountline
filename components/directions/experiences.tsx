"use client"

import { useState } from "react"
import { ArrowLeft, ArrowRight, Check, ChevronRight, Clock3, MapPin, Menu, PhoneIncoming, Store } from "lucide-react"
export { CallDemo, BakerySwitch, Details } from "@/components/mountline/widgets"
import { firstCall } from "@/components/mountline/examples"
import { Sheet, Voice, type Direction } from "@/components/mountline/shared"
import { Ridge } from "@/components/mountline/ridge"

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
