import { site } from "@/content/site"
import { SamNote } from "./hero"

const { story, what, sam, websites } = site

export function Offers() {
  const web = what.panes[0]
  const map = what.panes[1]
  return (
    <>
      <section className="sf-section" id="websites">
        <div className="sf-wrap sf-split">
          <div className="rv">
            <h2>{story.websitesBefore}<em>{story.websitesEm}</em></h2>
            <p className="sf-lead">{web.sub}</p>
            <p className="sf-copy">{web.result}</p>
            <p className="sf-fine">{web.footNote}</p>
            <div className="sf-actions">
              <a className="sf-btn sf-hit" href="/websites">{websites.see}</a>
            </div>
          </div>
          <div className="sf-panel rv">
            <p className="sf-panel-label">{site.mockup.stageLabel}</p>
            <p className="sf-copy"><strong>{site.mockup.site.url}</strong></p>
            <p className="sf-copy">{site.mockup.site.headlineStart}{site.mockup.site.headlineEm}{site.mockup.site.headlineEnd}</p>
            <p className="sf-copy">{site.mockup.site.body}</p>
          </div>
        </div>
      </section>

      <section className="sf-section">
        <div className="sf-wrap sf-split">
          <div className="rv">
            <h2>{story.listingsBefore}<em>{story.listingsEm}</em></h2>
            <p className="sf-lead">{map.sub}</p>
            <p className="sf-copy">{map.result}</p>
            <p className="sf-fine">{map.footNote}</p>
          </div>
          <div className="sf-panel rv">
            <p className="sf-panel-label">{site.mockup.stageLabel}</p>
            <p className="sf-copy"><strong>{site.mockup.google.name}</strong></p>
            <p className="sf-copy">{site.mockup.google.meta}</p>
            <p className="sf-copy"><span className="sf-open">{site.mockup.google.open}</span>{site.mockup.google.closes}</p>
          </div>
        </div>
      </section>

      <section className="sf-section" id="sam">
        <div className="sf-wrap sf-split">
          <div className="rv">
            <h2>{story.samBefore}<em>{story.samEm}</em></h2>
            <p className="sf-lead">{sam.lead}</p>
            <p className="sf-copy">{sam.testing}</p>
            <div className="sf-actions">
              <a className="sf-btn sf-hit" href={sam.tel}>{sam.hear}</a>
              <a className="sf-btn sf-btn-quiet sf-hit" href="/receptionist#contact">{sam.try}</a>
            </div>
            <SamNote />
          </div>
          <div className="sf-panel rv">
            <p className="sf-panel-label">{sam.label}</p>
            <div className="sf-summary">
              <strong>{story.requestTitle}</strong>
              {story.requestRows.map(([label, value]) => (
                <p key={label}><span>{label}</span> {value}</p>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
