"use client"

import { ChevronRight, Clock3, Phone, PhoneCall } from "lucide-react"
import { appCopy as copy } from "@/content/app"
import type { CallRow } from "@/lib/workspaces/model"
import { useCallbacks } from "./workspace-frame"
import { DoneControl } from "./done-control"

export function CallerMark({ call }: { call: CallRow }) {
  const colors = ["lilac", "peach", "rose", "sand", "sky"]
  const name = call.caller.trim().split(/\s+/).filter(word => /^\p{L}/u.test(word))
  const color = colors[Array.from(call.caller).reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % colors.length]
  return <span className={`initials ${color}`} aria-hidden="true">{name.slice(0, 2).map(word => word[0]).join("").toUpperCase() || <Phone size={16} />}</span>
}

function When({ call }: { call: CallRow }) {
  return <span className="callTime">{call.day !== "Today" && <>{call.day}<br /></>}{call.time}</span>
}

export function dialLink(call: CallRow) {
  return !call.simulated && !call.fictional && call.callbackTel && /^tel:\+1\d{3}(?!555)\d{7}$/.test(call.callbackTel)
    ? call.callbackTel : null
}

type RowProps = { call: CallRow; select: (call: CallRow) => void; selected?: boolean }
export function CallItem({ call, select, selected }: RowProps) {
  const { done } = useCallbacks()
  return <button className="callItem" aria-current={selected || undefined} onClick={() => select(call)}>
    <CallerMark call={call} />
    <span className="caller">
      <strong>{call.caller}</strong><span>{call.reason}</span>
      {!call.simulated && call.needsCallback && !done(call) && <span className="callFlag">
        <PhoneCall size={13} />{copy.callBack}{call.bestTime && " · " + call.bestTime}
      </span>}
    </span>
    <When call={call} /><ChevronRight size={17} className="rowArrow" />
  </button>
}

export function CallbackCard({ call, select }: RowProps) {
  const link = dialLink(call)
  return <article className="callbackCard">
    <button className="callbackMain" aria-haspopup="dialog" onClick={() => select(call)}>
      <CallerMark call={call} /><span className="caller"><strong>{call.caller}</strong><span>{call.reason}</span></span>
      <When call={call} />
    </button>
    <div>
      {link ? <a className="whenCall" href={link} aria-label={copy.call + " " + call.caller}><Phone size={16} />{call.bestTime || copy.callBack}</a> :
        <button className="whenCall" onClick={() => select(call)} aria-haspopup="dialog">
          {call.bestTime ? <Clock3 size={16} /> : <ChevronRight size={16} />}{call.bestTime || copy.open}
        </button>}
      <DoneControl call={call} />
    </div>
  </article>
}
