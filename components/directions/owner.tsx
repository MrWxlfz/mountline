"use client"

import { useEffect, useRef, useState } from "react"
import {
  ArrowLeft, ArrowUpRight, AudioLines, ChevronRight, CircleCheck,
  Clock3, Headphones, House, Inbox, MapPin, Phone, PhoneForwarded,
  PhoneIncoming, RotateCcw, Settings2, X,
} from "lucide-react"
import { Wordmark } from "@/components/brand/wordmark"
import { business, examples, firstCall, greeting, type Example } from "@/components/mountline/examples"
import { Initials, Status, MarkDone, DayQueue, CallItem, ReceptionistSheet, type CallActions } from "@/components/mountline/sample-controls"
import { Sheet, type Direction } from "@/components/mountline/shared"
import { Ridge } from "@/components/mountline/ridge"
import "@/components/mountline/owner.css"

type Overlay = "sam" | "account" | "detail" | null
type InboxFilter = "all" | "pending" | "done"
function CallDetail({ call, actions, embedded = false }: { call: Example; actions: CallActions; embedded?: boolean }) {
  const Name = embedded ? "h2" : "h3"
  const Reason = embedded ? "h3" : "h4"
  const [transcript, setTranscript] = useState(false)
  const status = actions.pending(call) ? "Call back" : call.callback ? "Done" : call.transferred ? "Transferred" : "Answered"
  return (
    <article className="callDetail">
      <div className="detailIdentity">
        <Initials call={call} />
        <div><Name>{call.name}</Name><p>{call.time} · {call.duration}</p></div>
        <span className="callOutcome" data-need={actions.pending(call)}>{status}</span>
      </div>
      <div className="detailSwitch" role="group" aria-label="Call details">
        <button aria-pressed={!transcript} onClick={() => setTranscript(false)}>Summary</button>
        <button aria-pressed={transcript} onClick={() => setTranscript(true)}>Transcript</button>
      </div>
      {transcript ? <div className="sampleTranscript">
        {[[ "Sam", greeting ], [call.name, call.question], ["Sam", call.answer], [call.name, call.reply]].map(([speaker, words]) =>
          <div key={words}><strong>{speaker}</strong><p>{words}</p></div>)}
      </div> : <div className="callSummary">
        <Reason>{call.reason}</Reason>
        <p>{call.summary}</p>
        <dl>
          {call.best && <div><dt><Clock3 size={17} />Best time</dt><dd>{call.best}</dd></div>}
          <div><dt><MapPin size={17} />Location</dt><dd>{call.area}, TX</dd></div>
          <div><dt><Phone size={17} />Demo number</dt><dd>(817) 555-01{42 + examples.indexOf(call)}</dd></div>
        </dl>
      </div>}
      <div className="detailEnd">
        {call.callback && <MarkDone call={call} {...actions} />}
        <small>Fictional call. This number can’t be dialed.</small>
      </div>
    </article>
  )
}

function AccountSheet({ direction, reset }: { direction: Direction; reset: () => void }) {
  return <div className="ownerSheet">
    <span className="profileCircle">JM</span>
    <h3>Jordan Miller</h3>
    <p>{business} · Keller, Texas</p>
    <p>This workspace uses fictional calls. Refreshing the page resets the demo, including completed callbacks and Sam’s status.</p>
    <button className="action" onClick={reset}><RotateCcw size={17} />Reset demo</button>
    <a className="textLink" href={`/directions/${direction}`}><ArrowLeft size={16} />Back to Mountline</a>
    <a className="textLink" href="/privacy">Privacy <ArrowUpRight size={15} /></a>
  </div>
}

export function OwnerStudy({ direction }: { direction: Direction }) {
  const day = direction === "daybreak"
  const [showQueue, setQueue] = useState(day)
  const [overlay, setOverlay] = useState<Overlay>(null)
  const [paused, setPaused] = useState(false)
  const [completed, setCompleted] = useState<Example[]>([])
  const [notice, notify] = useState<Example | null>(null)
  const [selection, setSelection] = useState(firstCall)
  const [filter, setFilter] = useState<InboxFilter>("all")
  const main = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!notice) return
    const hide = window.setTimeout(() => notify(null), 6500)
    return () => window.clearTimeout(hide)
  }, [notice])
  const pending = (call: Example) => call.callback && !completed.includes(call)
  const callbacks = examples.filter(pending)
  const filtered = filter === "all" ? examples : filter === "pending" ? callbacks : completed
  const current = filtered.includes(selection) ? selection : filtered[0]
  const actions: CallActions = {
    pending,
    select(call) {
      setSelection(call)
      if (day || window.matchMedia("(max-width: 1000px)").matches) setOverlay("detail")
    },
    toggle(call) {
      setCompleted(pending(call) ? [call, ...completed] : completed.filter(item => item !== call))
      notify(call)
      setOverlay(null)
    },
  }
  function navigate(queue: boolean, next: InboxFilter) {
    setQueue(queue)
    setFilter(next)
    setSelection(firstCall)
    main.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: "instant" })
  }
  function reset() {
    setPaused(false)
    setCompleted([])
    notify(null)
    setOverlay(null)
    navigate(day, "all")
  }
  const status = <Status paused={paused} open={() => setOverlay("sam")} />
  const brand = <a className="brandLink" href={`/directions/${direction}`} aria-label="Back to Mountline"><Wordmark /></a>
  const account = <button className="profileCircle" aria-label="Demo account" onClick={() => setOverlay("account")} aria-haspopup="dialog">JM</button>
  const nav = <nav aria-label="Client app" className="ownerTabs">
    <button aria-current={(day ? showQueue : filter !== "pending") ? "page" : undefined} onClick={() => navigate(day, "all")}>
      {day ? <House /> : <Inbox />} {day ? "Overview" : "Inbox"}
    </button>
    <button aria-current={(day ? !showQueue : filter === "pending") ? "page" : undefined} onClick={() => navigate(false, day ? "all" : "pending")}>
      <PhoneIncoming /> {day ? "Calls" : "Callbacks"}{callbacks.length > 0 && <span>{callbacks.length}</span>}
    </button>
    <button onClick={() => setOverlay("sam")} aria-haspopup="dialog"><AudioLines />Receptionist</button>
    <button onClick={() => setOverlay("account")} aria-haspopup="dialog"><Settings2 />Settings</button>
  </nav>
  return (
    <div className="ownerApp">
      <a className="jump" href="#overview">Skip to calls</a>
      <header className="ownerHead">
        {brand}
        {!day && <div className="businessId"><span className="businessIcon"><Headphones size={18} /></span><div><b>{business}</b><small>Demo workspace</small></div></div>}
        {nav}
        <div className="accountZone"><span>Demo · Fictional calls</span>{account}</div>
        {!day && <div className="asideBottom">
          <a href="/privacy">Privacy <ArrowUpRight size={15} /></a>
          <button onClick={() => setOverlay("account")}><span className="profileCircle">JM</span>Jordan Miller</button>
        </div>}
      </header>
      <main tabIndex={-1} id="overview" ref={main}>
        {day ? <section className="dayWelcome">
          <div>
            <p>{business} <span>·</span> Keller, TX</p>
            <h1>{showQueue ? <>Good morning, <em>Jordan.</em></> : "Your calls"}</h1>
            {status}
          </div>
        </section> : <div className="nightHead">
          <div><p className="mobileShop">{business}</p><p className="workspaceTag">Demo · Fictional calls</p><h1>{filter === "pending" ? "Callbacks" : "Call inbox"}</h1></div>
          <button className="statusPanel" onClick={() => setOverlay("sam")} aria-haspopup="dialog">
            <Ridge />
            <span><span className="stateLight" data-paused={paused} />Sam is {paused ? "paused" : "answering"}</span>
            <small>Demo line <ChevronRight size={14} /></small>
          </button>
        </div>}
        {showQueue ? <DayQueue actions={actions} goToCalls={() => navigate(false, "all")} /> :
          <div className="inboxLayout">
            <section className="inboxColumn" aria-label="Call list">
              <div className="callFilters" role="group" aria-label="Filter calls">
                {(["all", "pending", "done"] as const).map((key, index) => <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>
                  {["All calls", "Call back", "Done"][index]}
                  {key === "pending" && callbacks.length > 0 && <span>{callbacks.length}</span>}
                </button>)}
              </div>
              <div className="callList">
                {filtered.map(call => <CallItem key={call.name} call={call} actions={actions} selected={!day && current === call} />)}
                {!filtered.length && <div className="allDone"><CircleCheck size={26} />{filter === "done" ? "No completed callbacks yet." : "All callbacks are done."}</div>}
              </div>
            </section>
            {!day && <section className="reader" aria-label="Selected call">
              {current ? <CallDetail embedded key={current.name} call={current} actions={actions} /> : <div className="allDone"><PhoneForwarded />Choose a call to see the details.</div>}
            </section>}
          </div>}
      </main>
      {notice && <div className="updateToast" role="status">
        <span>{notice.name} · {pending(notice) ? "Reopened" : "Done"}</span>
        <button onClick={() => { actions.toggle(notice); notify(null) }}>Undo</button>
        <button aria-label="Dismiss" onClick={() => notify(null)}><X size={17} /></button>
      </div>}
      {overlay && <Sheet title={{sam:"Receptionist", account:"Demo settings", detail:"Example call"}[overlay]} dismiss={() => setOverlay(null)}>
        {overlay === "detail" && <CallDetail call={selection} actions={actions} />}
        {overlay === "sam" && <ReceptionistSheet paused={paused} onChange={() => setPaused(!paused)} />}
        {overlay === "account" && <AccountSheet direction={direction} reset={reset} />}
      </Sheet>}
    </div>
  )
}
