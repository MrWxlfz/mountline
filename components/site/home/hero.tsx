import { MountlineMark } from "@/components/brand/wordmark"
import { RebrandNotice } from "@/components/site/rebrand-notice"
import { Waveform } from "@/components/site/drawings"
import { site } from "@/content/site"

const { sam, story, what } = site

export function EarlyAccess() {
  return <span className="pill-soon"><i aria-hidden="true" />{sam.early}</span>
}

export function HearSam() {
  return <a className="btn btn-sam btn-lg hit" href={sam.tel}><i className="pulse" aria-hidden="true" />{sam.hear}</a>
}

export function TrySam({ href = "#contact" }: { href?: string }) {
  return <a className="btn btn-dark btn-lg hit" href={href}>{sam.try}</a>
}

export function DemoNumber({ text }: { text: string }) {
  const [before, after] = text.split(sam.number)
  return <>{before}<a className="text-link hit" href={sam.tel}>{sam.number}</a>{after}</>
}

function DemoLine() {
  const rest = sam.pageNote.split(sam.number)[1].replace(/^\.\s*/, "")
  return (
    <div className="demo-card">
      <div className="call-top">
        <span>
          <strong>North Texas Air</strong>
          <small>{sam.label}</small>
        </span>
        <EarlyAccess />
      </div>
      <a className="dial-number hit" href={sam.tel}>{sam.number}</a>
      <Waveform />
      <p className="bubble"><span>Sam</span>{sam.lines[0][1]}</p>
      <p className="dial-note">{rest}</p>
    </div>
  )
}

export function ExampleCall() {
  const [intro, end] = sam.listen.split(sam.hear)
  return (
    <section className="example-call" aria-label={sam.label}>
      <div className="call-stage">
        <div className="transcript">
          <div className="call-header">
            <h2>{sam.example}</h2>
            <Waveform />
          </div>
          <p className="call-label">{sam.label}</p>
          <ol>
            {sam.lines.map(([speaker, words], i) => (
              <li key={words} className={i === 1 ? "caller" : undefined}>
                <span>{speaker}</span>
                <p>{words}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="request-note">
          <strong>{sam.summary[0]}</strong>
          <p>{sam.summary[1]} <span>{sam.summary[2]}</span></p>
        </div>
      </div>
      <p className="caption">{intro}<a className="text-link hit" href={sam.tel}>{sam.hear}</a>{end}</p>
    </section>
  )
}

function HomeHero() {
  return (
    <section className="band forest hero">
      <div className="aurora" aria-hidden="true"><span /><span /></div>
      <div className="wrap hero-in">
        <div className="hero-mark rise">
          <span className="glow" aria-hidden="true" />
          <MountlineMark strokeWidth={2.2} />
        </div>
        <p className="eyebrow">{story.heroEyebrow}</p>
        <h1>{story.heroTitle}<em>{story.heroEm}</em></h1>
        <p className="lead">{what.lead}</p>
        <div className="btns">
          <a className="btn btn-sam btn-lg hit" href="/receptionist#contact"><i className="pulse" aria-hidden="true" />{sam.try}</a>
          <a className="btn btn-ghost btn-lg hit" href="/websites">{site.websites.see}</a>
        </div>
      </div>
      <div className="notice-slot"><RebrandNotice afterIntro delay={700} /></div>
    </section>
  )
}

function SamHero() {
  return (
    <section className="band paper sam-hero">
      <div className="wrap sam-hero-grid">
        <div>
          <EarlyAccess />
          <h1>Meet <em>Sam</em>, the AI receptionist.</h1>
          <p className="lead">{sam.pageLead}</p>
          <div className="btns"><HearSam /><TrySam /></div>
          <p className="demo-note"><DemoNumber text={sam.note} /></p>
          <p className="voice-only">{story.voiceOnly}</p>
        </div>
        <DemoLine />
      </div>
    </section>
  )
}

export function Hero({ home = false }: { home?: boolean }) {
  return home ? <HomeHero /> : <SamHero />
}
