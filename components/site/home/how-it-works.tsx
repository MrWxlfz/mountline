import { site } from "@/content/site"
import { ExampleCall, TrySam } from "./hero"

export function Steps({ items }: { items: readonly (readonly [string, string])[] }) {
  return (
    <ol className="sf-steps">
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
    <section className="sf-section" id="how">
      <div className="sf-wrap">
        <div className="rv">
          <p className="sf-kicker">{sam.early}</p>
          <h2>{full ? site.how.eyebrow : sam.how}</h2>
          <p className="sf-copy">{sam.testing}</p>
        </div>
        <div className="rv"><Steps items={sam.steps} /></div>
        {full && (
          <div className="sf-follow rv">
            <h3>{sam.today[0]}</h3>
            <p className="sf-copy">{sam.today[1]}</p>
            <div className="sf-follow">
              <ExampleCall />
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

export function Trial() {
  const { sam } = site
  return (
    <section className="sf-section">
      <div className="sf-wrap">
        <div className="rv">
          <p className="sf-kicker">{sam.early}</p>
          <h2>{sam.trial}</h2>
          <div className="sf-actions"><TrySam /></div>
        </div>
        <div className="rv"><Steps items={sam.trialSteps} /></div>
        <p className="sf-note rv">{sam.terms}</p>
      </div>
    </section>
  )
}
