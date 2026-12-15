import { RebrandNotice } from "@/components/site/rebrand-notice"
import { PhoneCallIcon } from "@/components/site/icons"
import { site } from "@/content/site"

const { sam } = site

export function EarlyAccess() {
  return <span className="pill-soon"><i aria-hidden="true" />{sam.early}</span>
}

export function HearSam() {
  return <a className="btn btn-green btn-lg hit" href={sam.tel}><PhoneCallIcon />{sam.hear}</a>
}

export function TrySam() {
  return <a className="btn btn-dark btn-lg hit" href="#contact">{sam.try}</a>
}

export function DemoNumber({ text }: { text: string }) {
  const [before, after] = text.split(sam.number)
  return <>{before}<a className="text-link hit" href={sam.tel}>{sam.number}</a>{after}</>
}

export function Contours() {
  return (
    <svg className="contours" viewBox="0 0 600 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {Array.from({ length: 19 }, (_, i) => (
        <path key={i} style={{ animationDelay: `${i * 40}ms` }} transform={`translate(${i * 9} ${i * 11})`}
          d="M-260 308 C-95 308 -85 155 42 160 S167 263 255 124 S370 45 423 -33 S532 -66 639 -220" />
      ))}
    </svg>
  )
}

function Waveform() {
  return (
    <svg className="waveform" viewBox="0 0 90 28" aria-hidden="true">
      {[3, 7, 4, 12, 22, 10, 17, 7, 4, 10, 19, 26, 14, 20, 8, 4, 10, 6, 3].map((h, i) => (
        <path key={i} style={{ animationDelay: `${i * 20}ms` }} d={`M${3 + i * 4.65} ${14 - h / 2}v${h}`} />
      ))}
    </svg>
  )
}

function DemoLine() {
  const [call, note] = sam.pageNote.split(sam.number)
  return (
    <div className="call-stage demo-line">
      <Contours />
      <div className="dial">
        <div className="call-header"><span className="eyebrow">{call}</span><Waveform /></div>
        <p><span className="line-number"><a className="hit" href={sam.tel}>{sam.number}</a>{note[0]}</span>{note.slice(1)}</p>
      </div>
    </div>
  )
}

export function ExampleCall() {
  const [intro, end] = sam.listen.split(sam.hear)
  return (
    <section className="example-call" aria-label={sam.label}>
      <div className="call-stage">
        <Contours />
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

export function Hero({ home = false }: { home?: boolean }) {
  return (
    <div className="hero grid-12">
      <div className="hero-copy">
        <EarlyAccess />
        <h1>{home ? sam.title : sam.pageTitle}</h1>
        <p className="lead">{home ? sam.lead : sam.pageLead}</p>
        <div className="btns"><HearSam /><TrySam /></div>
        {home && <p className="demo-note"><DemoNumber text={sam.note} /></p>}
        <p className="fallback">{sam.fallback[0]}<a className="text-link hit" href="#contact">{sam.fallback[1]}</a>{sam.fallback[2]}</p>
        {home && <p className="trust">{sam.trust}</p>}
      </div>
      {home ? <ExampleCall /> : <DemoLine />}
      {home && <div className="notice-slot"><RebrandNotice afterIntro delay={700} /></div>}
    </div>
  )
}
