"use client"

import { useEffect, useRef, useState, type KeyboardEvent } from "react"
import { usePathname } from "next/navigation"
import {
  ArrowLeft, ArrowUpRight, AudioLines, ChevronRight, CircleCheck, Headphones, House,
  Inbox, RotateCcw, Search, Settings2, X,
} from "lucide-react"
import { Wordmark } from "@/components/brand/wordmark"
import { business, examples, type Example } from "./examples"
import { CallItem, DayQueue, ReceptionistSheet, Status, type CallActions } from "./sample-controls"
import { Ridge } from "./ridge"
import { Sheet } from "./shared"
import { Appearance, useAppearance, useMedia } from "./appearance"
import { findCall, root as previewRoot, slug } from "./paths"
import { Reader } from "./reader"
import "./base.css"
import "./owner.css"
import "./application.css"

type Filter = "all" | "pending" | "done"
type Panel = "settings" | "sam" | null
type Section = "overview" | "calls"

function Settings({ reset, home }: { reset: () => void; home: string }) {
  return <div className="ownerSheet">
    <span className="profileCircle">JM</span>
    <h3>Jordan Miller</h3>
    <p>{business} · Keller, Texas</p>
    <h4>Appearance</h4>
    <Appearance />
    <p>This demo uses fictional calls. Reloading resets callbacks and Sam’s status. Only your appearance preference is saved on this device.</p>
    <button className="action" onClick={reset}><RotateCcw size={17} />Reset demo</button>
    <a className="textLink" href={home}><ArrowLeft size={16} />Back to Mountline</a>
    <a className="textLink" href={home === "/" ? "/id" : home + "/id"}>Mountline ID <ArrowUpRight size={15} /></a>
    <a className="textLink" href="/privacy">Privacy <ArrowUpRight size={15} /></a>
  </div>
}

function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
  const items = Array.from(event.currentTarget.querySelectorAll("button"))
  const next = items[items.indexOf(event.target as HTMLButtonElement) + (event.key === "ArrowDown" ? 1 : -1)]
  if (!next) return
  event.preventDefault()
  next.focus()
  if (matchMedia("(min-width: 1001px)").matches) next.click()
}

export function Workspace() {
  const path = usePathname()
  const preview = path.startsWith(previewRoot + "/")
  const root = preview ? previewRoot : "/sample"
  const home = preview ? previewRoot : "/"
  const [page, id] = path.slice(root.length + 1).split("/")
  const queue = page === "overview"
  const selected = findCall(id)
  const phone = useMedia("(max-width: 1000px)")
  const inSheet = queue || phone
  const { dark, preference } = useAppearance()
  const [panel, open] = useState<Panel>(null)
  const [paused, pause] = useState(false)
  const [completed, finish] = useState<Example[]>([])
  const [notice, notify] = useState<Example | null>(null)
  const [filter, setFilter] = useState<Filter>("all")
  const [search, setSearch] = useState("")
  const main = useRef<HTMLElement>(null)
  const field = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => notify(null), 6000)
    return () => window.clearTimeout(timer)
  }, [notice])

  const pending = (call: Example) => call.callback && !completed.includes(call)
  const callbacks = examples.filter(pending)
  const subset = filter === "all" ? examples : filter === "pending" ? callbacks : completed
  const calls = subset.filter(call => [call.name, call.reason, call.area].join(" ").toLowerCase().includes(search.trim().toLowerCase()))
  const current = selected && calls.includes(selected) ? selected : calls[0]
  const detail = !panel && inSheet && selected
  const section = root + "/" + page

  function clearSelection() {
    if (id) window.history.replaceState(null, "", section)
  }
  function dismiss() {
    if (panel) open(null)
    else if (window.history.state?.sampleSheet) window.history.back()
    else clearSelection()
  }
  function navigate(next: Section, replace = false) {
    const href = root + "/" + next
    if (replace) window.history.replaceState(null, "", href)
    else if (location.pathname !== href) window.history.pushState(null, "", href)
    setFilter("all")
    setSearch("")
    open(null)
    main.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: "instant" })
  }
  const actions: CallActions = {
    pending,
    select(call) {
      const href = section + "/" + slug(call)
      if (inSheet) window.history.pushState({ sampleSheet: true }, "", href)
      else window.history.replaceState(null, "", href)
    },
    toggle(call) {
      finish(pending(call) ? [call, ...completed] : completed.filter(item => item !== call))
      notify(call)
      if (detail) dismiss()
      else if (filter !== "all") clearSelection()
    },
  }
  function reset() {
    pause(false)
    finish([])
    notify(null)
    navigate("overview", true)
  }
  const openSam = () => open("sam")
  const openSettings = () => open("settings")

  return <div className="direction unified uApp" data-preference={preference} data-dark={dark}>
    <div className="ownerApp">
      <a className="jump" href="#workspace">Skip to calls</a>
      <header className="ownerHead">
        <a className="brandLink" href={home} aria-label="Back to Mountline"><Wordmark /></a>
        <div className="workspaceName">
          <span><Headphones size={18} /></span>
          <div><b>{business}</b><small>Demo workspace</small></div>
        </div>
        <nav aria-label="Client app" className="ownerTabs">
          <button aria-current={queue ? "page" : undefined} onClick={() => navigate("overview")}><House />Overview</button>
          <button aria-current={!queue ? "page" : undefined} onClick={() => navigate("calls")}><Inbox />Calls
            {callbacks.length > 0 && <span aria-label={callbacks.length + " callbacks"}>{callbacks.length}</span>}
          </button>
          <button onClick={openSam} aria-haspopup="dialog"><AudioLines />Receptionist</button>
          <button onClick={openSettings} aria-haspopup="dialog"><Settings2 />Settings</button>
        </nav>
        <div className="accountZone"><span>Demo · Fictional calls</span>
          <button className="profileCircle" aria-label="Demo account" onClick={openSettings} aria-haspopup="dialog">JM</button>
        </div>
        <div className="railEnd">
          <Appearance />
          <button onClick={openSettings} aria-haspopup="dialog"><span className="profileCircle">JM</span>Jordan Miller<ChevronRight size={16} /></button>
        </div>
      </header>
      <main id="workspace" tabIndex={-1} ref={main}>
        {queue ? <div className="queueWrap daybreak">
          <div className="welcomePanel">
            <Ridge ink={!dark} stage={paused ? 2 : 1} />
            <p>{business} <span>·</span> Keller, TX</p>
            <h1>Good morning, <em>Jordan.</em></h1>
            <Status paused={paused} open={openSam} />
          </div>
          <DayQueue actions={actions} goToCalls={() => navigate("calls")} />
          <p className="demoLine">Demo workspace · All calls are fictional</p>
        </div> : <div className="workDesk">
          <div className="deskTitle">
            <div><p><span>Demo · Fictional calls</span><span>{business}</span></p><h1>Call inbox</h1></div>
            <button className="lineStatus" onClick={openSam} aria-haspopup="dialog">
              <Ridge ink={!dark} stage={paused ? 2 : 1} />
              <span><span className="stateLight" data-paused={paused} />Sam is {paused ? "paused" : "answering"}</span>
              <small>Demo line <ChevronRight size={14} /></small>
            </button>
          </div>
          <div className="workSplit">
            <section aria-label="Call list">
              <div className="callSearch">
                <Search size={17} />
                <input ref={field} aria-label="Search calls" placeholder="Search calls" value={search} onChange={event => { setSearch(event.target.value); clearSelection() }} />
                {search && <button aria-label="Clear search" onClick={() => { setSearch(""); field.current?.focus() }}><X size={17} /></button>}
              </div>
              <div className="callFilters" role="group" aria-label="Filter calls">
                {(["all", "pending", "done"] as const).map((key, index) => <button key={key} aria-pressed={filter === key} onClick={() => { setFilter(key); clearSelection() }}>
                  {["All calls", "Call back", "Done"][index]}
                  {key === "pending" && callbacks.length > 0 && <span>{callbacks.length}</span>}
                </button>)}
              </div>
              <div className="callList" role="group" aria-label="Calls" onKeyDown={moveFocus}>
                {calls.map(call => <CallItem key={call.name} call={call} actions={actions} selected={!phone && call === current} />)}
                {!calls.length && <div className="allDone" role="status">{search ? <Search /> : <CircleCheck />}
                  {search ? "No calls match your search." : filter === "done" ? "No completed callbacks yet." : "All callbacks are done."}
                </div>}
              </div>
            </section>
            <section aria-label="Selected call" className="readingPane">
              {current ? <Reader key={current.name} call={current} actions={actions} /> :
                <div className="allDone"><Inbox />Choose a call to see the details.</div>}
            </section>
          </div>
        </div>}
      </main>
      {notice && <div className="updateToast" role="status">
        <span>{notice.name} · {pending(notice) ? "Reopened" : "Done"}</span>
        <button onClick={() => { actions.toggle(notice); notify(null) }}>Undo</button>
        <button aria-label="Dismiss" onClick={() => notify(null)}><X size={17} /></button>
      </div>}
      {(panel || detail) && <Sheet title={panel === "sam" ? "Receptionist" : panel === "settings" ? "Demo settings" : "Call details"} dismiss={dismiss}>
        {detail && <Reader sheet call={detail} actions={actions} />}
        {panel === "settings" && <Settings home={home} reset={reset} />}
        {panel === "sam" && <ReceptionistSheet paused={paused} onChange={() => pause(!paused)} />}
      </Sheet>}
    </div>
  </div>
}
