"use client"

import { useRef, useState, type KeyboardEvent } from "react"
import { useRouter } from "next/navigation"
import { CircleCheck, Inbox, Search, X } from "lucide-react"
import { appCopy as copy } from "@/content/app"
import type { CallRow, WorkspaceView } from "@/lib/workspaces/model"
import { CallsError } from "./calls-error"
import { CallItem } from "./call-row"
import { CallReader } from "./call-reader"
import { useCallSelection } from "./selection"
import { StatusCard } from "./status-card"
import { workspaceLabel } from "./workspace-frame"

type Filter = keyof typeof copy.filters

function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
  if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return
  const nodes = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button.callItem"))
  const position = nodes.indexOf(event.target as HTMLButtonElement)
  if (position < 0) return
  event.preventDefault()
  const next = event.key === "Home" ? 0 : event.key === "End" ? nodes.length - 1 : position + (event.key === "ArrowDown" ? 1 : -1)
  nodes[next]?.focus()
}

export function CallsView({ view, filter: initial, deepId }: { view: WorkspaceView; filter: Filter; deepId?: string }) {
  const { select, selected, sheet, clear, modal } = useCallSelection(view, false, deepId)
  const router=useRouter()
  const [filter, setFilter] = useState(initial)
  const [search, setSearch] = useState("")
  const field = useRef<HTMLInputElement>(null)
  const query = search.trim().toLocaleLowerCase()
  const matches = (call: CallRow) => [call.caller, call.reason, call.summary, call.callbackDisplay, call.address, call.bestTime]
    .some(value => value.toLocaleLowerCase().includes(query))
  const calls = (filter === "callback" ? view.callbacks : filter === "done" ? view.calls.filter(c => view.doneIds.includes(c.id)) : view.calls).filter(matches)
  const demo = view.access.kind === "demo"
  const examples = demo && filter === "all" ? view.examples.filter(matches) : []
  const current = selected && [...calls, ...examples].some(call => call.id === selected.id) ? selected : calls[0] || examples[0]
  const empty = query ? copy.noMatches : filter === "done" ? copy.noCompleted : filter === "callback" ? copy.caughtUp : copy.noCallsTitle
  const row = (call: CallRow) => <CallItem key={call.id} call={call} select={select} selected={!modal && current?.id === call.id} />
  return <div className="workDesk">
    <div className="deskTitle">
      <div><p><span>{workspaceLabel(view)}</span><span>{view.shop}</span></p><h1>{copy.inbox}</h1></div>
      <StatusCard compact view={view} />
    </div>
    {view.callsError ? <CallsError /> : <div className="workSplit">
      <section aria-label={copy.tabs.calls}>
        <div className="callSearch">
          <Search size={17} />
          <input ref={field} aria-label={copy.search} placeholder={copy.search} value={search}
            onChange={event => { setSearch(event.target.value); clear() }} />
          {search && <button aria-label={copy.clear} onClick={() => { setSearch(""); clear(); field.current?.focus() }}><X size={17} /></button>}
        </div>
        <div className="callFilters" role="group" aria-label="Filter calls">
          {(["all", "callback", "done"] as const).map(key => <button key={key} aria-pressed={filter === key}
            onClick={() => { if (!demo) {router.push(view.base+"/calls?filter="+key);return} setFilter(key); clear() }}>
            {copy.filters[key]}{key === "callback" && (view.waiting??view.callbacks.length) > 0 && <span>{view.waiting??view.callbacks.length}</span>}
          </button>)}
        </div>
        <div className="callList" role="group" aria-label={copy.tabs.calls} onKeyDown={moveFocus}>
          {calls.map(row)}
          {!calls.length && (examples.length === 0 || !query) && <div className="allDone" role="status">
            {query ? <Search /> : filter === "callback" ? <CircleCheck /> : <Inbox />}{empty}
          </div>}
          {examples.length > 0 && <><h2 className="exampleHeading">{copy.fictional}</h2>{examples.map(row)}</>}
        </div>
      </section>
      <section aria-label={copy.detail} className="readingPane">
        {current ? <CallReader key={current.id} call={current} demo={demo} /> : <div className="allDone"><Inbox />{copy.select}</div>}
      </section>
    </div>}
    {sheet}
  </div>
}
