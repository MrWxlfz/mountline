import { appCopy } from "@/content/app"
import { EmptyState } from "@/components/system/feedback"
import { CallsError } from "./calls-error"
import type { CallRow, OwnerView } from "@/lib/demo/owner-view"
import { CallRows } from "./call-row"
import { DoneControl } from "./done-control"
import { DescriptionList } from "@/components/system/list"
import Link from "next/link"

export function CallsView({ view, filter }: { view: OwnerView; filter: "callback" | "all" }) {
  const real = filter === "callback"
    ? view.callbacks
    : [...view.callbacks, ...view.recent].filter((call, index, list) => list.findIndex((item) => item.id === call.id) === index)
  const allReal = dedupe([...view.callbacks, ...view.recent])
  const shown = filter === "all" ? allReal : view.callbacks
  return (
    <>
      <header className="app-title">
        <h1 className="t-title-1">{appCopy.tabs.calls}</h1>
        <div className="seg" role="radiogroup" aria-label="Which calls">
          <Link href={`/o/${view.slug}/calls?filter=callback`} className="t-label" data-on={filter === "callback" ? "true" : "false"} aria-current={filter === "callback" ? "page" : undefined}>{appCopy.callBack}</Link>
          <Link href={`/o/${view.slug}/calls?filter=all`} className="t-label" data-on={filter === "all" ? "true" : "false"} aria-current={filter === "all" ? "page" : undefined}>{appCopy.all}</Link>
        </div>
      </header>
      {view.callsError ? <CallsError /> : null}
      {!view.callsError && shown.length === 0 ? (
        <EmptyState
          title={filter === "callback" ? appCopy.caughtUp : appCopy.noCallsTitle}
          body={filter === "callback" ? undefined : appCopy.noCallsBody}
        />
      ) : null}
      {group(shown).map((group) => (
        <section className="group" key={group.day}>
          <h2 className="t-footnote group-label">{group.day}</h2>
          <CallRows slug={view.slug} calls={group.calls} showDone={filter === "callback"} />
        </section>
      ))}
      {view.examples.length > 0 ? (
        <section className="group">
          <h2 className="t-footnote group-label">{appCopy.examples}</h2>
          <CallRows slug={view.slug} calls={view.examples} exampleGroup />
          <p className="list-footer t-footnote tone-secondary">{appCopy.examplesFooter}</p>
        </section>
      ) : null}
      <span className="sr">{real.length}</span>
    </>
  )
}

function dedupe(calls: CallRow[]) {
  return calls.filter((call, index, list) => list.findIndex((item) => item.id === call.id) === index)
}

function group(calls: CallRow[]) {
  const groups: { day: string; calls: CallRow[] }[] = []
  for (const call of calls) {
    const last = groups.at(-1)
    if (!last || last.day !== call.day) groups.push({ day: call.day, calls: [call] })
    else last.calls.push(call)
  }
  return groups
}

export function CallDetail({ view, call }: { view: OwnerView; call: CallRow }) {
  const done = view.doneIds.includes(call.id)
  return (
    <>
      <header className="app-title">
        <Link className="t-label" href={`/o/${view.slug}/calls`}>{appCopy.back}</Link>
        <h1 className="t-title-1">{call.caller}</h1>
        {call.simulated ? <p className="t-footnote tone-secondary">{appCopy.example}. {call.fictional ? appCopy.fictionalNumber : ""}</p> : null}
      </header>
      <section className="group">
        <div className="list">
          <DescriptionList items={[
            { term: "Reason", detail: call.reason },
            { term: "Callback", detail: call.callbackDisplay },
            { term: "Best time", detail: call.bestTime || "—" },
            { term: "Outcome", detail: call.outcome },
            { term: "Time", detail: `${call.day}, ${call.time}` },
            { term: "Duration", detail: call.duration || "—" },
          ]} />
        </div>
      </section>
      <div className="hero-actions">
        {call.callbackTel && !call.simulated && !call.fictional ? <a className="btn" data-variant="primary" data-size="lg" href={call.callbackTel}>{appCopy.callBack}</a> : <p className="t-footnote tone-secondary">{call.simulated || call.fictional ? appCopy.fictionalCall : appCopy.numberMissing}</p>}
        {!call.simulated ? <DoneControl slug={view.slug} id={call.id} done={done} /> : null}
      </div>
      <details className="group">
        <summary className="t-label">{appCopy.transcript}</summary>
        <div className="transcript">
          {call.transcript.map((turn, index) => (
            <p key={index} className="t-callout turn" data-role={turn.role}>{turn.role === "agent" ? "Sam" : call.caller}: {turn.text}</p>
          ))}
        </div>
      </details>
      <p className="t-footnote tone-secondary">{appCopy.noRecording}</p>
    </>
  )
}
