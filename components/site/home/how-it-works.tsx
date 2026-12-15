import { site } from "@/content/site"
import { EarlyAccess, TrySam } from "./hero"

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

export function HowSamWorks({ full = false }: { full?: boolean }) {
  const { sam } = site
  return (
    <section className="block-space split grid-12 rv" id="how">
      <div>
        <EarlyAccess />
        <h2>{full ? site.how.eyebrow : sam.how}</h2>
        <p className="small">{sam.testing}</p>
      </div>
      <div>
        <Steps items={sam.steps} />
        {full && <aside className="today"><h3>{sam.today[0]}</h3><p>{sam.today[1]}</p></aside>}
      </div>
    </section>
  )
}

export function Trial() {
  const { sam } = site
  return (
    <section className="block-space split grid-12 trial rv">
      <div>
        <EarlyAccess />
        <h2>{sam.trial}</h2>
        <p className="small">{sam.terms}</p>
        <TrySam />
      </div>
      <Steps items={sam.trialSteps} />
    </section>
  )
}
