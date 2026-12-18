"use client"

import { useState } from "react"
import { AlignLeft, Clock3, MapPin, Phone, PhoneCall, ListChecks } from "lucide-react"
import { Voice } from "@/components/mountline/shared"
import { appCopy as copy } from "@/content/app"
import type { CallRow } from "@/lib/workspaces/model"
import { CallerMark, dialLink } from "./call-row"
import { DoneControl } from "./done-control"
import { useCallbacks } from "./workspace-frame"

export function CallReader({ call, dismiss, demo }: { call: CallRow; dismiss?: () => void; demo: boolean }) {
  const [transcript, show] = useState(false)
  const { done, error, readOnly } = useCallbacks()
  const pending = !call.simulated && call.needsCallback && !done(call)
  const label = call.simulated ? copy.example : pending ? copy.callBack : done(call) ? copy.done : call.outcome
  const Name = dismiss ? "h3" : "h2"
  const Reason = dismiss ? "h4" : "h3"
  const tel = dialLink(call)
  return <article className="uReader">
    <div className="detailIdentity">
      <CallerMark call={call} />
      <div><Name>{call.caller}</Name><p>{[call.day, call.time, call.duration].filter(Boolean).join(" · ")}</p></div>
      <span className="callOutcome" data-need={pending}>{label}</span>
    </div>
    <div className="detailSwitch" role="group" aria-label={copy.detail}>
      <button aria-pressed={!transcript} onClick={() => show(false)}><PhoneCall size={16} />{copy.summary}</button>
      <button aria-pressed={transcript} onClick={() => show(true)}><AlignLeft size={17} />{copy.transcript}</button>
    </div>
    {transcript ? <div className="exchange">
      {call.transcript.length === 0 && <p>{copy.noTranscript}</p>}
      {call.transcript.map((turn, index) => {
        const sam = turn.role === "agent"
        return <div key={index}>
          {sam ? <Voice /> : <CallerMark call={call} />}
          <div><strong>{sam ? "Sam" : call.caller}</strong>{sam && index === 0 && <small>{copy.ai}</small>}<p>{turn.text}</p></div>
        </div>
      })}
    </div> : <div className="callSummary">
      <Reason>{call.reason}</Reason>
      {call.reason !== call.summary && <p>{call.summary || copy.noSummary}</p>}
      <dl>
        {call.bestTime && <div><dt><Clock3 size={16} />{copy.bestTime}</dt><dd>{call.bestTime}</dd></div>}
        {call.address && <div><dt><MapPin size={16} />{copy.location}</dt><dd>{call.address}</dd></div>}
        <div><dt><Phone size={16} />{copy.number}</dt><dd>{tel ? <a className="whenCall" href={tel}>{call.callbackDisplay}</a> : call.callbackDisplay}</dd></div>
        <div><dt><ListChecks size={16} />{copy.outcome}</dt><dd>{call.outcome}</dd></div>
      </dl>
    </div>}
    <div className="detailEnd">
      {tel && <a className="whenCall" href={tel}><Phone size={16} />{copy.callBack}</a>}
      <DoneControl call={call} after={dismiss} />
      {dismiss && error && <p className="tone-danger" role="alert">{error}</p>}
      {readOnly && <small>Calls and callback changes are off in preview.</small>}
      {!readOnly && !tel && <small>{call.fictional || call.simulated ? copy.fictionalCall : copy.numberMissing}</small>}
      {demo && !call.simulated && !call.fictional && <small>{copy.demoAudio}</small>}
    </div>
  </article>
}
