import { site } from "@/content/site"
import { ArrowRightIcon, PlusIcon } from "../icons"
import { Steps } from "./how-it-works"

const { mockup, websites, what, how } = site

function OakAndEmber() {
  const { site: bakery, google } = mockup
  return (
    <figure className="bakery-stage">
      <figcaption className="eyebrow">{mockup.stageLabel}</figcaption>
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
    <div className={full ? "web-intro grid-12" : "web-intro grid-12 block-space rv"}>
      <div>
        {full ? <h1>{websites.title}</h1> : <><span className="eyebrow">{websites.eyebrow}</span><h2>{websites.shortTitle}</h2></>}
        <p className="lead">{full ? websites.lead : websites.intro}</p>
        <a className="btn btn-dark btn-lg hit" href={full ? "/contact" : "/websites"}>
          {full ? websites.ask : websites.see}<ArrowRightIcon />
        </a>
      </div>
      <OakAndEmber />
    </div>
  )
}

export function WebsiteDetails() {
  return (
    <>
      <section className="block-space split grid-12 rv">
        <div>
          <h2>{what.eyebrow}</h2>
          <p className="lead">{what.lead}</p>
          <ul className="feats">
            {what.feats.map(feat => <li key={feat.label}>
              {"soon" in feat ? <a className="text-link" href="/receptionist">{feat.label} · {feat.soon}</a> : feat.label}
            </li>)}
          </ul>
        </div>
        <div className="examples">
          <h2>{websites.examples}</h2>
          <p className="small">{what.panes[0].footNote}</p>
          <div className="qs">
            {what.panes.map((pane, i) => (
              <details key={pane.key} name="example" open={i === 0}>
                <summary>{pane.title}<PlusIcon /></summary>
                <span className="eyebrow">{mockup.stageLabel} · {site.example.business}</span>
                <p>{pane.sub}</p>
                {"ask" in pane && <blockquote>{pane.ask}</blockquote>}
                <ul>{pane.steps.map(step => <li key={step}>{step}</li>)}</ul>
                <p>{pane.result}</p>
                {i > 0 && "footNote" in pane && <p>{pane.footNote}</p>}
              </details>
            ))}
          </div>
        </div>
      </section>
      <section className="block-space split grid-12 rv">
        <div>
          <h2>{how.eyebrow}</h2>
          <div className="message">
            <span className="eyebrow">{mockup.stageLabel}</span>
            <h3>{websites.message}</h3>
            <p>{what.panes[0].ask}</p>
          </div>
        </div>
        <Steps items={how.steps.map(step => [step.title + ".", step.body])} />
      </section>
    </>
  )
}
