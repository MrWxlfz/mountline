import { site } from "@/content/site"
import { Steps } from "./how-it-works"

const { mockup, websites, what, how } = site

function OakAndEmber() {
  const { site: bakery, google } = mockup
  return (
    <figure className="sf-stage">
      <figcaption>{mockup.stageLabel}</figcaption>
      <div className="win w-site" aria-hidden="true">
        <div className="win-bar"><i /><i /><i /><span className="url">{bakery.url}</span></div>
        <div className="bk">
          <div className="bk-nav">
            <span className="bk-logo">{bakery.logo}</span>
            <div className="bk-links">{bakery.links.map(link => <span key={link}>{link}</span>)}</div>
          </div>
          <div className="bk-body">
            <div className="bk-eye">{bakery.eyebrow}</div>
            <div className="bk-title">{bakery.headlineStart}<em>{bakery.headlineEm}</em>{bakery.headlineEnd}</div>
            <p>{bakery.body}</p>
            <div className="bk-row"><b>{bakery.pickup}</b></div>
          </div>
        </div>
      </div>
      <div className="win w-gbp" aria-hidden="true">
        <div className="win-bar"><span>{google.bar}</span></div>
        <div className="gbp-map" />
        <div className="gbp">
          <b>{google.name}</b>
          <div className="meta">{google.meta}</div>
          <div className="open"><em>{google.open}</em>{google.closes}</div>
          <div className="gbp-acts">{google.actions.map(action => <span key={action}>{action}</span>)}</div>
        </div>
      </div>
    </figure>
  )
}

export function Websites({ full = false }: { full?: boolean }) {
  return (
    <div className={full ? "sf-hero sf-hero-short" : "sf-section"}>
      <div className="sf-wrap sf-split">
        <div>
          {full ? <h1>{websites.title}</h1> : <h2>{websites.shortTitle}</h2>}
          <p className="sf-lead">{full ? websites.lead : websites.intro}</p>
          <div className="sf-actions">
            <a className="sf-btn sf-hit" href={full ? "/contact" : "/websites"}>
              {full ? websites.ask : websites.see}
            </a>
          </div>
        </div>
        <OakAndEmber />
      </div>
    </div>
  )
}

export function WebsiteDetails() {
  return (
    <>
      <section className="sf-section">
        <div className="sf-wrap sf-split rv">
          <div>
            <h2>{what.eyebrow}</h2>
            <p className="sf-lead">{what.lead}</p>
            <ul className="sf-plain">
              {what.feats.map(feat => (
                <li key={feat.label}>
                  {"soon" in feat ? <a className="sf-text sf-hit" href="/receptionist">{feat.label}</a> : <strong>{feat.label}</strong>}
                  {"soon" in feat ? <span>{feat.soon}</span> : null}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>{websites.examples}</h2>
            <div className="sf-examples">
              {what.panes.map((pane) => (
                <article key={pane.key}>
                  <p className="sf-kicker">{mockup.stageLabel}</p>
                  <h3>{pane.title}</h3>
                  <p>{pane.sub}</p>
                  {"ask" in pane && pane.ask ? <blockquote>{pane.ask}</blockquote> : null}
                  <ul>{pane.steps.map(step => <li key={step}>{step}</li>)}</ul>
                  <p className="sf-copy">{pane.result}</p>
                  {"footNote" in pane && pane.footNote ? <p className="sf-fine">{pane.footNote}</p> : null}
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="sf-section">
        <div className="sf-wrap rv">
          <h2>{how.title}</h2>
          <p className="sf-kicker sf-follow">{mockup.stageLabel}</p>
          <blockquote className="sf-lead">{what.panes[0].ask}</blockquote>
          <p className="sf-note">{websites.message}</p>
          <Steps items={how.steps.map(step => [step.title + ".", step.body])} />
        </div>
      </section>
    </>
  )
}
