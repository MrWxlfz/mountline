import { Suspense } from "react"
import { ConceptDemo } from "@/components/concept-demo"
import { EcosystemMap } from "@/components/ecosystem-map"
import { HashScroll } from "@/components/hash-scroll"
import { HowItWorks } from "@/components/how-it-works"
import { Intelligence } from "@/components/intelligence"
import { PortDetail } from "@/components/port-detail"
import { ProductCanvas } from "@/components/product-canvas"
import { ProductViewer } from "@/components/product-viewer"
import { SiteHeader } from "@/components/site-header"
import { WaitlistForm } from "@/components/waitlist-form"
import { assets } from "@/lib/assets"

export default function HomePage() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <SiteHeader />
      <HashScroll />
      <main id="main">
        <section className="hero wrap" id="top">
          <div>
            <p className="status">Experimental concept · not a shipping product</p>
            <h1>Give anything intelligence.</h1>
            <p className="lede">
              Sense is a proposed miniature sensor you attach to an ordinary object, teach in
              conversation, and reuse somewhere else. Stick it. Teach it. Forget it.
            </p>
            <div className="hero__actions">
              <a className="btn" href="#demo">
                Experience the concept
              </a>
            </div>
          </div>
          <ProductViewer />
        </section>

        <Suspense fallback={<div className="section demo-fallback" id="demo" aria-hidden="true" />}>
          <ConceptDemo />
        </Suspense>

        <HowItWorks />

        <Intelligence />

        <section className="section" id="ecosystem">
          <div className="wrap">
            <h2>A later connected home.</h2>
            <p className="section__intro">
              Integrations with Matter, Apple Home, Alexa, Google Home, Home Assistant, IFTTT, and
              third-party APIs are planned. None are implemented, certified, or endorsed here.
            </p>
            <EcosystemMap />
          </div>
        </section>

        <section className="section" id="design">
          <div className="wrap">
            <h2>A small object, meant to move.</h2>
            <p className="section__intro">
              The proposed enclosure is a matte-white puck, about 38&nbsp;mm across and 10&nbsp;mm
              thick, with a status light, USB-C, and a removable mount. These are concept dimensions,
              not verified production specifications.
            </p>
            <div className="materials">
              <PortDetail />
              <div>
                <img src={assets.explodedConcept} alt="Conceptual exploded view of Sense internals, not an engineered circuit layout" width={900} height={1200} />
                <p className="note">
                  Conceptual internals only. The layers show enclosure, a simplified sensing volume,
                  a power volume, and a mount. They are not a PCB design.
                </p>
                <div className="stage stage--model">
                  <ProductCanvas exploded label="Interactive conceptual model of the Sense puck, exploded" />
                </div>
                <p className="note">Drag to rotate. Reduced motion keeps the model still.</p>
              </div>
            </div>
            <p className="section__intro">
              The architecture is intended to be compact, reusable, privacy-conscious, and low-power.
              Battery runtime, waterproofing, and price are not specified.
            </p>
          </div>
        </section>

        <section className="section section--band" id="developers">
          <div className="wrap developers">
            <div>
              <h2>A later developer surface.</h2>
              <p className="section__intro">
                A future SDK and capability ecosystem could let authorized tools subscribe to taught
                events. That work is research. There is no public API on this site.
              </p>
              <p className="planned">Research · no public API</p>
            </div>
            <img
              src={assets.puckAngle}
              alt=""
              width={524}
              height={416}
            />
          </div>
        </section>

        <section className="section" id="privacy">
          <div className="wrap privacy">
            <div>
              <h2>Physical events, not surveillance.</h2>
              <p className="section__intro">
                Sense is intended to notice movement on an object. A mailbox opening is not a
                conversation. Sensor inferences can be wrong, and sensitive actions would require
                explicit authorization.
              </p>
            </div>
            <figure className="privacy__figure">
              <img
                src={assets.onWasher}
                alt="Conceptual photograph of Sense attached to a washing machine"
                width={1280}
                height={720}
              />
              <figcaption className="note">
                Conceptual photograph. The puck is shown at an illustrative scale.
              </figcaption>
            </figure>
          </div>
        </section>

        <section className="section close wrap" id="close">
          <div className="close__copy">
            <h2>Your world, a little more intelligent.</h2>
            <a className="btn" href="#demo">
              Experience the concept
            </a>
            <WaitlistForm />
          </div>
          <img
            className="close__puck"
            src={assets.puckTop}
            alt="Founder render of the Sense puck"
            width={700}
            height={543}
          />
        </section>
      </main>
      <footer className="site-footer">
        <div className="wrap">
          sense is an experimental concept by Mountline Labs. Hardware, integrations, and the
          developer surface have not shipped.
        </div>
      </footer>
    </>
  )
}
