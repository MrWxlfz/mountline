import { Aurora } from "@/components/surface/aurora"
import { RebrandNotice } from "@/components/site/rebrand-notice"
import { site } from "@/content/site"

const { sam, story, websites } = site

export function HearSam() {
  return <a className="sf-btn sf-hit" href={sam.tel}>{sam.hear}</a>
}

export function TrySam({ href = "#contact" }: { href?: string }) {
  return <a className="sf-btn sf-btn-quiet sf-hit" href={href}>{sam.try}</a>
}

export function DemoNumber({ text }: { text: string }) {
  const [before, after] = text.split(sam.number)
  return <>{before}<a className="sf-text sf-hit" href={sam.tel}>{sam.number}</a>{after}</>
}

/** The existing AI and recording disclosure, verbatim, under a Hear Sam button. */
export function SamNote({ id }: { id?: string }) {
  return <p className="sf-note" id={id}><DemoNumber text={sam.note} /></p>
}

export function ExampleCall() {
  const [intro, end] = sam.listen.split(sam.hear)
  return (
    <section className="sf-split" aria-label={sam.label}>
      <div>
        <h2>{sam.example}</h2>
        <p className="sf-note">{sam.label}</p>
        <div className="sf-lines">
          {sam.lines.map(([speaker, words]) => (
            <p key={words}><span>{speaker}</span>{words}</p>
          ))}
        </div>
      </div>
      <div>
        <div className="sf-summary">
          <strong>{sam.summary[0]}</strong>
          <p>{sam.summary[1]}</p>
          <p>{sam.summary[2]}</p>
        </div>
        <p className="sf-note">{intro}<a className="sf-text sf-hit" href={sam.tel}>{sam.hear}</a>{end}</p>
      </div>
    </section>
  )
}

function CallPanel() {
  return (
    <aside className="sf-panel" aria-label={sam.label}>
      <p className="sf-panel-label">{sam.label}</p>
      <div className="sf-lines">
        {sam.lines.map(([speaker, words]) => (
          <p key={words}><span>{speaker}</span>{words}</p>
        ))}
      </div>
      <div className="sf-summary">
        <strong>{sam.summary[0]}</strong>
        <p>{sam.summary[1]}</p>
        <p>{sam.summary[2]}</p>
      </div>
    </aside>
  )
}

function HomeHero() {
  return (
    <section className="sf-hero">
      <Aurora />
      <div className="sf-hero-grid">
        <div className="sf-hero-in">
          <p className="sf-kicker">{story.heroEyebrow}</p>
          <h1>{story.heroTitle}<br />{story.heroLine}<em>{story.heroEm}</em></h1>
          <p className="sf-lead">{story.heroLead}</p>
          <div className="sf-actions">
            <a className="sf-btn sf-hit" id="hear" href={sam.tel}>{sam.hear}</a>
            <a className="sf-btn sf-btn-quiet sf-hit" href="/websites">{websites.see}</a>
          </div>
          <SamNote id="sam-note" />
          <RebrandNotice afterIntro delay={700} />
        </div>
        <CallPanel />
      </div>
    </section>
  )
}

function SamHero() {
  return (
    <section className="sf-hero">
      <Aurora />
      <div className="sf-hero-grid">
        <div className="sf-hero-in">
          <p className="sf-kicker">{sam.early}</p>
          <h1>{sam.pageTitle}</h1>
          <p className="sf-lead">{sam.pageLead}</p>
          <div className="sf-actions">
            <HearSam />
            <TrySam />
          </div>
          <p className="sf-note"><DemoNumber text={sam.note} /></p>
          <p className="sf-fine">{story.voiceOnly}</p>
        </div>
        <aside className="sf-panel">
          <p className="sf-panel-label">{sam.label}</p>
          <div className="sf-lines">
            <p><span>Sam</span>{sam.lines[0][1]}</p>
          </div>
          <p className="sf-note"><DemoNumber text={sam.pageNote} /></p>
        </aside>
      </div>
    </section>
  )
}

export function Hero({ home = false }: { home?: boolean }) {
  return home ? <HomeHero /> : <SamHero />
}
