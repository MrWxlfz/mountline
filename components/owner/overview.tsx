import { appCopy } from "@/content/app"
import { EmptyState } from "@/components/system/feedback"
import { CallsError } from "./calls-error"
import type { OwnerView } from "@/lib/demo/owner-view"
import { CallRows } from "./call-row"
import { StatusCard } from "./status-card"

export function Overview({ view }: { view: OwnerView }) {
  const real = view.callbacks.length + view.recent.length
  return (
    <>
      <header className="app-title">
        <p className="t-callout tone-secondary">{view.greeting}</p>
        <h1 className="t-title-1">{view.shop}</h1>
      </header>
      <StatusCard slug={view.slug} initial={view.presence} paused={view.paused} />
      {view.callsError ? <CallsError /> : null}
      {!view.callsError && real === 0 && view.examples.length === 0 ? (
        <EmptyState title={appCopy.noCallsTitle} body={appCopy.noCallsBody} />
      ) : null}
      {view.callbacks.length > 0 ? (
        <section className="group">
          <h2 className="t-footnote group-label">{appCopy.callBack} · {view.callbacks.length}</h2>
          <CallRows slug={view.slug} calls={view.callbacks.slice(0, 3)} showDone />
          <a className="list-main t-label" href={`/o/${view.slug}/calls?filter=callback`}>{appCopy.seeAll}</a>
        </section>
      ) : null}
      {view.recent.length > 0 ? (
        <section className="group">
          <h2 className="t-footnote group-label">Recent calls</h2>
          <CallRows slug={view.slug} calls={view.recent} />
          <a className="list-main t-label" href={`/o/${view.slug}/calls?filter=all`}>{appCopy.seeAllCalls}</a>
        </section>
      ) : null}
      {view.examples.length > 0 ? (
        <section className="group">
          <h2 className="t-footnote group-label">{appCopy.examples}</h2>
          {real === 0 ? <p className="t-callout group-note">{appCopy.examplesIntro}</p> : null}
          <CallRows slug={view.slug} calls={view.examples.slice(0, 5)} exampleGroup />
          {real > 0 ? <p className="list-footer t-footnote tone-secondary">{appCopy.examplesFooter}</p> : null}
        </section>
      ) : null}
    </>
  )
}
