"use client"

import { useState } from "react"
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronRight, Menu, NotebookPen, PhoneIncoming } from "lucide-react"
import { examples } from "./examples"
import { Ridge } from "./ridge"
import { Sheet, Voice } from "./shared"
import { inboxLink, root } from "./paths"

export function Navigation({ preview }: { preview: boolean }) {
  const [open, setOpen] = useState(false)
  return <>
    <button className="iconBtn mobileMenu" aria-label="Open navigation" aria-haspopup="dialog" onClick={() => setOpen(true)}><Menu /></button>
    {open && <Sheet title="Mountline" dismiss={() => setOpen(false)}>
      <nav aria-label="Mobile" className="sheetLinks">
        {[
          ["Meet Sam", preview ? root + "/sam" : "/receptionist"], ["Websites & Google", preview ? root + "#websites" : "/websites"],
          ...(!preview ? [["Work", "/work"]] : []), ["About Luke", preview ? root + "#about" : "/luke"],
          ["Sample client app", (preview ? root : "/sample") + "/overview"], ["Sign in", preview ? root + "/id" : "/id"], ["Talk to Luke", "/contact"],
        ].map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}<ChevronRight size={18} /></a>)}
      </nav>
    </Sheet>}
  </>
}

const scenarios = [
  { label: "Repair", call: examples[0], result: "Maya’s AC is blowing warm air in Keller. Call before noon about a repair visit today." },
  { label: "Service area", call: examples[2], result: "Olivia asked about service in Roanoke. Sam confirmed coverage. No callback needed." },
  { label: "Transfer", call: examples[3], result: "James needed help choosing a filter. Sam transferred him to the office." },
]

export function Demonstration({ compact = false, preview = false }: { compact?: boolean; preview?: boolean }) {
  const [scenario, choose] = useState(0)
  const [stage, select] = useState(0)
  const { call, result } = scenarios[scenario]
  const name = call.name.split(" ")[0]
  const steps = [
    { title: name + " · Caller", text: call.question, icon: <PhoneIncoming size={17} /> },
    { title: "Sam · AI receptionist", text: call.answer, icon: <Voice simple /> },
    { title: name + " · Caller", text: call.reply, icon: <PhoneIncoming size={17} /> },
    { title: "In your inbox", text: result, icon: <NotebookPen size={17} /> },
  ]
  const current = steps[stage]
  const last = stage === steps.length - 1
  return (
    <div className="sampleStage" data-compact={compact} role="group" aria-label="Fictional call walkthrough">
      {!compact && <div className="sampleCases" role="group" aria-label="Call scenario">
        {scenarios.map(({label}, index) => <button key={label} aria-pressed={scenario === index} onClick={() => { choose(index); select(0) }}>{label}</button>)}
      </div>}
      <Ridge ink stage={[1, 0, 2, 3][stage] + scenario * .5} />
      <div className="stageCard">
        <div className="stageText" aria-live="polite" aria-atomic="true">
          <div key={scenario + "-" + stage}>
            <span className="inline">{current.icon}{current.title}</span>
            <p>{last ? current.text : "“" + current.text + "”"}</p>
          </div>
        </div>
        <div className="sequence">
          <span className="stepMarks">
            {steps.map((step, i) => <button key={i} aria-label={`Step ${i + 1}, ${step.title}`} aria-pressed={i === stage} onClick={() => select(i)}><i /></button>)}
          </span>
          <button className="iconBtn" aria-label="Previous step" onClick={() => select((stage + 3) % 4)}><ArrowLeft size={18} /></button>
          {last ? <a className="nextLine" href={inboxLink(call, preview)}>Open call <ArrowUpRight size={17} /></a>
          : <button className="nextLine" onClick={() => select(stage + 1)}>{["Sam’s answer", "Caller’s reply", "See the note"][stage]} <ArrowRight size={17} /></button>}
        </div>
      </div>
      <p className="fictional">North Texas Air · Fictional call</p>
    </div>
  )
}
