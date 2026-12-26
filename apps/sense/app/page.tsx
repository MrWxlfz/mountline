import { Suspense } from "react"
import { ConceptDemo } from "@/components/concept-demo"
import { Intelligence } from "@/components/intelligence"
import { ProductCanvas } from "@/components/product-canvas"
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
          <div className="stage">
            <img
              src={assets.heroPuck}
              alt="Conceptual studio photograph of the Sense puck"
              width={1200}
              height={900}
            />
            <p className="stage__caption">Conceptual imagery · replaceable asset</p>
          </div>
        </section>

        <Suspense fallback={<p className="wrap note">Loading the concept demo…</p>}>
          <ConceptDemo />
        </Suspense>

        <section className="section" id="how">
          <div className="wrap">
            <h2>Attach. Teach. Let it work.</h2>
            <p className="section__intro">
              The proposed experience is physical first. The object stays ordinary. Sense learns the
              motion that matters.
            </p>
            <div className="beats">
              <article className="beat">
                <div className="beat__copy">
                  <h3>Attach</h3>
                  <p>Place the puck on a washer, a food container, a mailbox, or another object with a useful motion.</p>
                </div>
                <figure>
                  <img src={assets.onWasher} alt="Conceptual photograph of Sense attached to a washing machine" width={1600} height={900} />
                </figure>
              </article>
              <article className="beat">
                <div className="beat__copy">
                  <h3>Teach</h3>
                  <p>Say what you want it to notice, then demonstrate the behavior once. The demo on this page shows that conversation with scripted logic.</p>
                </div>
                <figure>
                  <img src={assets.onPetFood} alt="Conceptual photograph of Sense on a pet food container" width={1200} height={900} />
                </figure>
              </article>
              <article className="beat">
                <div className="beat__copy">
                  <h3>Let it work</h3>
                  <p>After the pattern is taught, the concept is for the device to recognize the event and send a notification or an authorized action.</p>
                </div>
                <figure>
                  <img src={assets.onMailbox} alt="Conceptual photograph of Sense on a mailbox" width={1200} height={900} />
                </figure>
              </article>
            </div>
          </div>
        </section>

        <Intelligence />

        <section className="section" id="ecosystem">
          <div className="wrap">
            <h2>A later connected home.</h2>
            <p className="section__intro">
              Integrations with Matter, Apple Home, Alexa, Google Home, Home Assistant, IFTTT, and
              third-party APIs are planned. None are implemented, certified, or endorsed here.
            </p>
            <div className="eco">
              <div className="eco-map">
                <svg viewBox="0 0 460 320" role="img" aria-label="Diagram of planned integrations around Sense">
                  <circle cx="230" cy="150" r="36" fill="#1c1b18" />
                  <text x="230" y="155" textAnchor="middle" fill="#fbfaf6" fontSize="14">
                    sense
                  </text>
                  {[
                    [78, 58, "Matter"],
                    [382, 58, "Apple Home"],
                    [58, 160, "Alexa"],
                    [402, 160, "Google Home"],
                    [110, 262, "Home Assistant"],
                    [350, 262, "IFTTT"],
                  ].map(([x, y, label]) => (
                    <g key={String(label)}>
                      <line x1="230" y1="150" x2={Number(x)} y2={Number(y)} stroke="#8a8478" />
                      <circle cx={Number(x)} cy={Number(y)} r="8" fill="#fbfaf6" stroke="#8a8478" />
                      <text x={Number(x)} y={Number(y) + 24} textAnchor="middle" fill="#1c1b18" fontSize="12">
                        {label}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
              <div>
                <p>
                  The intended path is local event recognition first, then an authorized handoff to a
                  phone, a home system, or an API. Compatibility is a future goal, not a current
                  claim.
                </p>
                <p className="planned">Planned integrations · not available</p>
              </div>
            </div>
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
              <img src={assets.materialCloseup} alt="Conceptual close-up of the Sense enclosure and USB-C port" width={1200} height={900} />
              <div>
                <img src={assets.explodedConcept} alt="Conceptual exploded view of Sense internals, not an engineered circuit layout" width={900} height={1200} />
                <p className="note">
                  Conceptual internals only. The layers show enclosure, a simplified sensing volume,
                  a power volume, and a mount. They are not a PCB design.
                </p>
                <div className="stage stage--model" style={{ marginTop: 16 }}>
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

        <section className="section" id="developers">
          <div className="wrap dev">
            <h2>A later developer surface.</h2>
            <p className="section__intro">
              A future SDK and capability ecosystem could let authorized tools subscribe to taught
              events. That work is research. There is no public API on this site.
            </p>
          </div>
        </section>

        <section className="section" id="privacy">
          <div className="wrap privacy">
            <h2>Physical events, not surveillance.</h2>
            <p className="section__intro">
              Sense is intended to notice movement on an object. A mailbox opening is not a
              conversation. Sensor inferences can be wrong, and sensitive actions would require
              explicit authorization.
            </p>
          </div>
        </section>

        <section className="section close wrap" id="close">
          <img
            src={assets.heroPuck}
            alt="Conceptual photograph of the Sense puck"
            width={1200}
            height={900}
            style={{ width: "min(420px, 100%)", borderRadius: 28 }}
          />
          <h2>Your world, a little more intelligent.</h2>
          <a className="btn" href="#demo">
            Experience the concept
          </a>
          <WaitlistForm />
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
