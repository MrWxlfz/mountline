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

const places = [
  { name: "Roanoke", className: "nw" },
  { name: "Trophy Club", className: "n" },
  { name: "Southlake", className: "e" },
  { name: "North Richland Hills", className: "s" },
  { name: "Fort Worth", className: "sw" },
] as const

/** Flowing contour lines, with a small knoll at Keller. Not concentric rings. */
export function TopoMap() {
  return (
    <div className="topo" role="img" aria-label="Topographic map centered on Keller, Texas, with Roanoke, Trophy Club, Southlake, North Richland Hills, and Fort Worth">
      <svg viewBox="0 0 640 460" aria-hidden="true">
        <path className="index" d="M-20 46c78-22 128 26 198 8 58-16 96 30 158 12 72-20 118 18 176 2 54-16 96 10 148-8" />
        <path d="M-20 96c64 18 118-30 188-6 52 16 90-32 152-8 66 24 104-18 166 6 52 18 86-12 146 14" />
        <path d="M-20 148c56-22 108 28 168 4 44-16 74 10 108-4 30-12 46 26 82 14 40-14 76 20 126 2 52-18 96 12 156-10" />
        <path className="index" d="M-20 206c48-6 92 16 142 2 38-12 64 8 96-6 20-8 30-24 50-36 24-16 40-4 56 12 16 16 24 38 52 42 44 6 74-22 126-6 50 14 94-10 146 12" />
        <path d="M-20 262c44 12 90-18 136 2 38 16 62-6 100 8 30 12 42 30 66 50 22 20 50 16 74 0 26-18 42-42 82-36 46 6 74 26 126 8 54-16 94 10 146-8" />
        <path d="M-20 312c40-8 74 16 116 4 34-10 62 12 96 2 30-8 54 14 88 4 32-8 56 16 94 6 36-10 72 14 108 2 38-12 74 14 116 0" />
        <path className="index" d="M-20 348c34 6 62-12 96 2 30 12 54-8 82 4 28 12 50 0 78 12 26 10 48-4 76 6 30 12 56 0 84 10 32 12 58-6 92 4 34 12 64 0 100 12" />
        <path d="M-20 384c30-6 56 10 84 2 28-8 50 10 78 2 26-8 48 12 76 4 28-8 52 10 80 2 30-8 56 12 84 4 32-8 58 10 86 2" />
        <path d="M-20 416c26 4 48-8 74 2 24 8 44 0 68 6 22 8 42-2 64 4 24 8 44 0 68 8 26 8 48 0 74 8" />
        <path className="near" d="M268 164c22-32 70-36 92-8 20 26 12 58-16 72-32 16-78 2-90-22-8-16-6-28 14-42z" />
        <path className="near" d="M290 174c12-18 40-18 50-2 10 16 2 34-16 40-18 6-44-4-48-18-2-8 2-14 14-20z" />
        <path className="ridge" d="M352 156c30-8 46 12 78 2 28-8 52 14 84 0" />
        <path className="ridge" d="M246 214c-34 10-52 32-92 24-28-6-48 8-78 2" />
      </svg>
      <span className="topo-pin" aria-hidden="true" />
      <p className="topo-keller">Keller, Texas</p>
      <p className="topo-coord">{story.kellerCoord}</p>
      {places.map((place) => (
        <span key={place.name} className={`topo-label ${place.className}`}>
          {place.className === "s" ? <>North Richland<br />Hills</> : place.name}
        </span>
      ))}
    </div>
  )
}
