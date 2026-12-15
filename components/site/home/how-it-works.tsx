import { site } from "@/content/site"
import { ExampleCall, TrySam } from "./hero"

export function Steps({ items }: { items: readonly (readonly [string, string])[] }) {
  return (
    <ol className="step-list">
      {items.map(([title, body]) => (
        <li key={title}>
          <h3>{title}</h3>
          <p>{body}</p>
        </li>
      ))}
    </ol>
  )
}

function AccessLabel() {
  return <span className="eyebrow access-label">{site.sam.early}</span>
}

export function HowSamWorks({ full = false }: { full?: boolean }) {
  const { sam } = site
  return (
    <section className="block-space sam-how" id="how">
      <div className="section-intro rv">
        <div>
          <AccessLabel />
          <h2>{full ? site.how.eyebrow : sam.how}</h2>
        </div>
        <p className="small">{sam.testing}</p>
      </div>
      <div className="rv"><Steps items={sam.steps} /></div>
      {full && (
        <div className="call-detail grid-12 rv">
          <aside className="today"><h3>{sam.today[0]}</h3><p>{sam.today[1]}</p></aside>
          <ExampleCall />
        </div>
      )}
    </section>
  )
}

export function Trial() {
  const { sam } = site
  return (
    <section className="block-space trial">
      <div className="section-intro rv">
        <div>
          <AccessLabel />
          <h2>{sam.trial}</h2>
        </div>
        <TrySam />
      </div>
      <div className="rv"><Steps items={sam.trialSteps} /></div>
      <p className="small rv">{sam.terms}</p>
    </section>
  )
}
