import { ExampleBrowser, ExampleListing, ExampleSamStack } from "@/components/site/drawings"
import { site } from "@/content/site"
import { SamNote } from "./hero"

const { story, what, sam, websites } = site

export function Offers() {
  const web = what.panes[0]
  const map = what.panes[1]
  return (
    <>
      <section className="band paper offer" id="websites">
        <div className="wrap offer-grid">
          <div className="rv">
            <p className="eyebrow">{story.websitesEyebrow}</p>
            <h2>{story.websitesBefore}<em>{story.websitesEm}</em></h2>
            <p className="lead">{web.sub}</p>
            <p>{web.result}</p>
            <p className="fine">{web.footNote}</p>
            <a className="btn btn-dark btn-lg hit" href="/websites">{websites.see}</a>
          </div>
          <div className="rv"><ExampleBrowser /></div>
        </div>
      </section>

      <section className="band paper offer offer-flip">
        <div className="wrap offer-grid">
          <div className="rv">
            <p className="eyebrow">{story.listingsEyebrow}</p>
            <h2>{story.listingsBefore}<em>{story.listingsEm}</em></h2>
            <p className="lead">{map.sub}</p>
            <p>{map.result}</p>
            <p className="fine">{map.footNote}</p>
          </div>
          <div className="rv"><ExampleListing /></div>
        </div>
      </section>

      <section className="band forest offer offer-sam" id="sam">
        <div className="aurora" aria-hidden="true"><span /></div>
        <div className="wrap offer-grid">
          <div className="rv">
            <p className="eyebrow">{story.samEyebrow}</p>
            <h2>{story.samBefore}<em>{story.samEm}</em></h2>
            <p className="lead">{sam.lead}</p>
            <p>{sam.testing}</p>
            <div className="cta-stack">
              <div className="btns">
                <a className="btn btn-sam btn-lg hit" href={sam.tel}><i className="pulse" aria-hidden="true" />{sam.hear}</a>
                <a className="btn btn-ghost btn-lg hit" href="/receptionist#contact">{sam.try}</a>
              </div>
              <SamNote />
            </div>
          </div>
          <div className="rv"><ExampleSamStack /></div>
        </div>
      </section>
    </>
  )
}
