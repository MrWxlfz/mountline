"use client"

import { useState } from "react"
import { Clock3, MapPin, Phone, PhoneCall, AlignLeft } from "lucide-react"
import { examples, greeting, type Example } from "./examples"
import { Initials, MarkDone, type CallActions } from "./sample-controls"
import { Voice } from "./shared"

function Transcript({ call }: { call: Example }) {
  return <div className="exchange">
    {[greeting, call.question, call.answer, call.reply].map((phrase, index) => {
      const sam = index % 2 === 0
      return <div key={phrase}>
        {sam ? <Voice /> : <Initials call={call} />}
        <div>
          <strong>{sam ? "Sam" : call.name.split(" ")[0]}</strong>
          {index === 0 && <small>AI receptionist</small>}
          <p>{phrase}</p>
        </div>
      </div>
    })}
  </div>
}

export function Reader({ call, actions, sheet = false }: { call: Example; actions: CallActions; sheet?: boolean }) {
  const [transcript, show] = useState(false)
  const pending = actions.pending(call)
  const status = pending ? "Call back" : call.callback ? "Done" : call.transferred ? "Transferred" : "Answered"
  const Name = sheet ? "h3" : "h2"
  const Reason = sheet ? "h4" : "h3"
  return <article className="uReader">
    <div className="detailIdentity">
      <Initials call={call} />
      <div><Name>{call.name}</Name><p>{call.time} · {call.duration}</p></div>
      <span className="callOutcome" data-need={pending}>{status}</span>
    </div>
    <div className="detailSwitch" role="group" aria-label="Call details">
      <button aria-pressed={!transcript} onClick={() => show(false)}><PhoneCall size={16} />Summary</button>
      <button aria-pressed={transcript} onClick={() => show(true)}><AlignLeft size={17} />Transcript</button>
    </div>
    {transcript ? <Transcript call={call} /> :
    <div className="callSummary">
      <Reason>{call.reason}</Reason>
      <p>{call.summary}</p>
      <dl>
        {call.best && <div><dt><Clock3 size={16} />Best time</dt><dd>{call.best}</dd></div>}
        <div><dt><MapPin size={16} />Location</dt><dd>{call.area}, TX</dd></div>
        <div><dt><Phone size={16} />Demo number</dt><dd>(817) 555-01{42 + examples.indexOf(call)}</dd></div>
      </dl>
    </div>}
    <div className="detailEnd">
      {call.callback && <MarkDone call={call} {...actions} />}
      <small>Fictional call · Dialing is off in this preview.</small>
    </div>
  </article>
}
