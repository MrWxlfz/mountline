"use client"

import Link from "next/link"
import { ArrowRight, CircleCheck, Inbox } from "lucide-react"
import { appCopy as copy } from "@/content/app"
import { useAppearance } from "@/components/mountline/appearance"
import { Ridge } from "@/components/mountline/ridge"
import type { WorkspaceView } from "@/lib/workspaces/model"
import { CallsError } from "./calls-error"
import { StatusCard } from "./status-card"
import { CallbackCard, CallItem } from "./call-row"
import { workspaceLabel } from "./workspace-frame"
import { useCallSelection } from "./selection"

export function Overview({ view }: { view: WorkspaceView }) {
  const { dark } = useAppearance()
  const { select, sheet } = useCallSelection(view, true)
  const inbox = view.base + "/calls"
  const [greeting, ...rest] = view.greeting.split(", ")
  const waiting = view.callbacks
  const recent = view.calls.filter(call => !waiting.some(row => row.id === call.id)).slice(0, 5)
  const examples = view.access.kind === "demo" && !recent.length && view.examples.length > 0
  return <div className="queueWrap daybreak">
    <div className="welcomePanel">
      <Ridge ink={!dark} stage={view.paused ? 2 : 1} />
      <p>{view.shop}{view.city && <> <span>·</span> {view.city}</>}</p>
      <h1>{greeting}{rest.length > 0 && <>, <em>{rest.join(", ")}.</em></>}</h1>
      <StatusCard view={view} />
    </div>
    {view.callsError ? <CallsError /> : <div className="dayQueue" data-empty={!view.calls.length && !examples}>
      <section>
        <div className="groupTitle"><h2>{copy.needs}</h2>
          {waiting.length > 0 && <span>{waiting.length}</span>}
          {waiting.length > 3 && <Link href={inbox + "?filter=callback"}>{copy.seeAll}<ArrowRight size={16} /></Link>}
        </div>
        {waiting.slice(0, 3).map(call => <CallbackCard key={call.id} call={call} select={select} />)}
        {!waiting.length && <div className="allDone" role="status">
          {view.calls.length ? <><CircleCheck />{copy.caughtUp}</> : <><Inbox />{copy.noCallsTitle}<p>{copy.noCallsBody}</p></>}
        </div>}
      </section>
      {(examples || view.calls.length > 0) && <section>
        <div className="groupTitle"><h2>{examples ? copy.fictional : copy.recent}</h2>
          <Link href={inbox}>{copy.seeAll}<ArrowRight size={16} /></Link>
        </div>
        {examples && <p className="exampleContext">{copy.exampleNote}</p>}
        <div className="callList">
          {(examples ? view.examples.slice(0, 4) : recent.length ? recent : view.recent).map(call =>
            <CallItem key={call.id} call={call} select={select} />)}
          {!view.calls.length && !examples && <div className="allDone">{copy.noCallsTitle}</div>}
        </div>
      </section>}
    </div>}
    <p className="demoLine">{workspaceLabel(view)}{!view.previewExit && view.access.kind === "demo" && " · " + copy.demoFooter.replace("{date}", view.access.ends)}</p>
    {sheet}
  </div>
}
