import { MountlineMark } from "@/components/brand/wordmark"
import { site } from "@/content/site"

const { mockup, story, sam } = site

export function Waveform({ className = "waveform" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 168 28" aria-hidden="true">
      {[4, 8, 5, 14, 22, 10, 18, 7, 4, 11, 20, 26, 14, 21, 9, 5, 12, 7, 4, 9, 16, 24, 12, 18, 8, 5, 10, 6, 3].map((h, i) => (
        <path key={i} style={{ animationDelay: `${i * 45}ms` }} d={`M${4 + i * 5.6} ${14 - h / 2}v${h}`} />
      ))}
    </svg>
  )
}

/** A browser with three dots and no address bar. The page inside is the example bakery. */
export function ExampleBrowser() {
  const bakery = mockup.site
  return (
    <figure className="frame">
      <figcaption className="eyebrow">{mockup.stageLabel}</figcaption>
      <div className="frame-window">
        <div className="frame-bar" aria-hidden="true"><i /><i /><i /></div>
        <div className="frame-site">
          <div className="frame-nav">
            <strong>{bakery.logo}</strong>
            <span>{bakery.links.join("   ")}</span>
          </div>
          <p className="eyebrow">{bakery.eyebrow}</p>
          <p className="frame-title">{bakery.headlineStart}<em>{bakery.headlineEm}</em>{bakery.headlineEnd}</p>
          <p>{bakery.body}</p>
          <span className="frame-cta">{bakery.pickup}</span>
        </div>
      </div>
    </figure>
  )
}

/** A drawn map card. Maple Street Dental is an example, not a client. */
export function ExampleListing() {
  const dental = story.dental
  return (
    <figure className="frame">
      <figcaption className="eyebrow">{mockup.stageLabel}</figcaption>
      <div className="map-card">
        <div className="map-art" aria-hidden="true">
          <span className="map-query">{story.listingSearch}</span>
          <svg viewBox="0 0 320 168" className="map-svg">
            {Array.from({ length: 8 }, (_, i) => <path key={`v${i}`} d={`M${20 + i * 40} 0 V168`} />)}
            {Array.from({ length: 5 }, (_, i) => <path key={`h${i}`} d={`M0 ${16 + i * 36} H320`} />)}
            <path className="map-road" d="M-10 140 L330 28" />
            <circle cx="78" cy="48" r="28" className="map-park" />
            <circle cx="250" cy="36" r="34" className="map-park" />
          </svg>
          <span className="map-pin" />
          <span className="map-town">Keller</span>
        </div>
        <div className="map-body">
          <strong>{dental.name}</strong>
          <p>{dental.meta}</p>
          <p className="map-open"><em>{dental.open}</em>{dental.closes}</p>
          <div className="map-bars" aria-hidden="true"><i /><i /><i /></div>
          <div className="map-actions" aria-hidden="true">
            <span>Website</span><span>Directions</span><span>Call</span>
          </div>
          <p className="map-status"><i />{dental.status}</p>
        </div>
      </div>
    </figure>
  )
}

/** The drawn incoming-call card and the request it sends. Both are examples. */
export function ExampleSamStack() {
  return (
    <div className="sam-stack">
      <figure className="frame">
        <figcaption className="eyebrow">{mockup.stageLabel}</figcaption>
        <div className="call-card">
          <div className="call-top">
            <span className="avatar" aria-hidden="true">NB</span>
            <span>
              <strong>Northgate Builders</strong>
              <small>{story.answered}</small>
            </span>
            <span className="pill-soon"><i />{sam.early}</span>
          </div>
          <Waveform />
          <p className="bubble"><span>Sam</span>{story.bubble}</p>
        </div>
      </figure>
      <figure className="frame request-float">
        <figcaption className="sr-only">{mockup.stageLabel}</figcaption>
        <div className="request-card">
          <div className="request-top">
            <span className="mini-mark" aria-hidden="true"><MountlineMark strokeWidth={2.4} /></span>
            <span>Mountline</span>
            <span className="now">{story.now}</span>
          </div>
          <p className="request-title">{story.requestTitle}</p>
          <dl>
            {story.requestRows.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p className="pill-soon"><i />{sam.early}</p>
        </div>
      </figure>
    </div>
  )
}

export function TopoMap() {
  const around = site.towns.items.filter((town) => town.name !== "Keller")
  const spots = [
    { name: "Trophy Club", x: "48%", y: "16%" },
    { name: "Roanoke", x: "16%", y: "38%" },
    { name: "Southlake", x: "78%", y: "36%" },
    { name: "Grapevine", x: "84%", y: "58%" },
    { name: "Colleyville", x: "70%", y: "74%" },
  ].filter((spot) => around.some((town) => town.name === spot.name))

  return (
    <div className="topo">
      <svg viewBox="0 0 640 520" aria-hidden="true">
        {Array.from({ length: 8 }, (_, i) => (
          <ellipse key={i} cx="320" cy="214" rx={58 + i * 36} ry={40 + i * 26} />
        ))}
      </svg>
      <span className="topo-pin" aria-hidden="true" />
      <p className="topo-keller">Keller, Texas</p>
      <p className="topo-coord">{story.kellerCoord}</p>
      {spots.map((spot) => (
        <span key={spot.name} className="topo-label" style={{ left: spot.x, top: spot.y }}>{spot.name}</span>
      ))}
    </div>
  )
}
