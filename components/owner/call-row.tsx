import Link from "next/link"
import { appCopy } from "@/content/app"
import { Icon } from "@/components/system/icons"
import type { CallRow } from "@/lib/demo/owner-view"
import { DoneControl } from "./done-control"

export function CallRows({
  slug,
  calls,
  showDone,
}: {
  slug: string
  calls: CallRow[]
  showDone?: boolean
}) {
  return (
    <div className="list">
      {calls.map((call) => (
        <div className="list-row" key={call.id}>
          <Link className="list-main" href={`/o/${slug}/calls/${call.id}`}>
            <span className="t-headline">
              {call.caller}
              {call.simulated ? <span className="t-footnote tone-secondary"> · {appCopy.example}</span> : null}
            </span>
            <span className="t-callout tone-secondary">{call.reason}</span>
          </Link>
          <span className="list-side">
            <span className="t-footnote list-meta nums">{call.time}</span>
            {call.callbackTel ? (
              <a className="icon-btn" href={call.callbackTel} aria-label={`${appCopy.call} ${call.caller}`}>
                <Icon name="phone" />
              </a>
            ) : null}
            {showDone ? <DoneControl slug={slug} id={call.id} done={false} /> : null}
          </span>
        </div>
      ))}
    </div>
  )
}
