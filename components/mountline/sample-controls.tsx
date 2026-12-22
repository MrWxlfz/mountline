"use client"

import { useState } from "react"
import { ArrowRight, Check, ChevronRight, CircleCheck, Clock3, PhoneCall, Undo2 } from "lucide-react"
import { business, examples, greeting, type Example } from "./examples"
import { Voice } from "./shared"

export type CallActions = {
  pending: (call: Example) => boolean
  toggle: (call: Example) => void
  select: (call: Example) => void
}

export function Initials({ call }: { call: Example }) {
  return <span className={`initials ${call.color}`} aria-hidden="true">{call.name.split(" ").map(part => part[0]).join("")}</span>
}

export function Status({ paused, open }: { paused: boolean; open: () => void }) {
  return (
    <button className="samState" onClick={open} aria-haspopup="dialog">
      <span className="stateLight" data-paused={paused} />Sam is {paused ? "paused" : "answering"}<ChevronRight size={16} />
    </button>
  )
}

export function MarkDone({ call, pending, toggle }: { call: Example } & Pick<CallActions, "pending" | "toggle">) {
  const label = pending(call) ? "Mark done" : "Reopen"
  return (
    <button className="finishCall" aria-label={`${label} · ${call.name}`} onClick={() => toggle(call)}>
      {pending(call) ? <Check size={17} /> : <Undo2 size={16} />}{label}
    </button>
  )
}

function CallbackCard({ call, actions }: { call: Example; actions: CallActions }) {
  return (
    <article className="callbackCard">
      <button className="callbackMain" onClick={() => actions.select(call)} aria-haspopup="dialog">
        <Initials call={call} />
        <span className="caller"><strong>{call.name}</strong><span>{call.reason} · {call.area}</span></span>
        <span className="callTime">{call.time}</span>
      </button>
      <div>
        <button className="whenCall" onClick={() => actions.select(call)} aria-label={`Open ${call.name}’s call · ${call.best}`} aria-haspopup="dialog"><Clock3 size={16} />{call.best}</button>
        <MarkDone call={call} {...actions} />
      </div>
    </article>
  )
}

export function CallItem({ call, actions, selected }: { call: Example; actions: CallActions; selected?: boolean }) {
  const needsCall = actions.pending(call)
  return (
    <button className="callItem" aria-current={selected || undefined} onClick={() => actions.select(call)}>
      <Initials call={call} />
      <span className="caller">
        <strong>{call.name}</strong><span>{call.reason}</span>
        {needsCall && <span className="callFlag"><PhoneCall size={13} />Call back · {call.best.replace(/^./, c => c.toLowerCase())}</span>}
      </span>
      <span className="callTime">{call.time}</span>
      <ChevronRight size={17} className="rowArrow" />
    </button>
  )
}

export function DayQueue({ actions, goToCalls }: { actions: CallActions; goToCalls: () => void }) {
  const waiting = examples.filter(actions.pending)
  return (
    <div className="dayQueue">
      <section>
        <div className="groupTitle"><h2>Needs a callback</h2>{waiting.length > 0 && <span>{waiting.length}</span>}</div>
        {waiting.length ? waiting.map(call => <CallbackCard key={call.name} call={call} actions={actions} />) : <div className="allDone"><CircleCheck size={26} />All callbacks are done.</div>}
      </section>
      <section>
        <div className="groupTitle"><h2>Recent calls</h2><button onClick={goToCalls}>See all <ArrowRight size={16} /></button></div>
        <div className="callList">
          {examples.filter(call => !actions.pending(call)).slice(0, 4).map(call => <CallItem key={call.name} call={call} actions={actions} />)}
        </div>
      </section>
    </div>
  )
}

export function ReceptionistSheet({ paused, onChange }: { paused: boolean; onChange: () => void }) {
  const [checking, confirm] = useState(false)
  return <div className="ownerSheet">
    <Voice />
    <h3>{paused ? "Sam is paused" : checking ? "Pause Sam in this demo?" : "Sam is answering"}</h3>
    {checking ? <>
      <p>This changes the status of the sample line only. You can turn Sam back on at any time.</p>
      <button className="action" onClick={() => { onChange(); confirm(false) }}>Pause in demo</button>
      <button className="textLink" onClick={() => confirm(false)}>Cancel</button>
    </> : <>
      <p>Fictional demo line · {business}. Your changes stay in this preview. Real calls are unaffected.</p>
      <h4>Greeting</h4><p>“{greeting}”</p>
      <h4>Call handling</h4><p>Sam answers questions and takes messages. The team handles bookings, quotes and payments.</p>
      <button className="action" onClick={() => paused ? onChange() : confirm(true)}>{paused ? "Turn Sam on" : "Pause Sam"}</button>
    </>}
  </div>
}
