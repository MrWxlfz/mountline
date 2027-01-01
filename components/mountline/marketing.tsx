import type { ReactNode } from "react"
import { FirstTouch } from "@/components/site/first-touch"
import { PlaceholderWarning } from "@/components/site/placeholder-warning"
import { ContactForm } from "@/components/marketing/contact-form"
import Image from "next/image"
import { Wordmark } from "@/components/brand/wordmark"
import { site } from "@/content/site"
import { BakerySwitch, CallDemo, Details } from "./widgets"
import { firstCall } from "./examples"
import { Demonstration, Navigation } from "./demonstration"
import { inboxLink, root } from "./paths"
import "./public.css"

function Header({ active, preview }: { active: string; preview: boolean }) {
  return <header className="mast">
    <div className="bound">
      <a className="brandLink" href={preview ? root : "/"} aria-label="Mountline home"><Wordmark /></a>
      <nav aria-label="Main">
        <a href={preview ? root + "/sam" : "/receptionist"} aria-current={active === "sam" ? "page" : undefined}>Meet Sam</a>
        <a href={preview ? root + "#websites" : "/websites"} aria-current={active === "websites" ? "page" : undefined}>Websites</a>
        {!preview && <a href="/work" aria-current={active === "work" ? "page" : undefined}>Work</a>}
        <a href={preview ? root + "#about" : "/luke"} aria-current={active === "luke" ? "page" : undefined}>About</a>
        {!preview && <a href="/contact" aria-current={active === "contact" ? "page" : undefined}>Contact</a>}
      </nav>
      <div className="mastActions">
        <a className="signIn" href={preview ? root + "/id" : "/id"}>Sign in</a>
        <a className="action" href={site.homePage.primaryHref}>{site.homePage.primary}</a>
        <Navigation preview={preview} />
      </div>
    </div>
  </header>
}

function ExampleNote() {
  const example = site.homePage.example
  return <figure className="stage">
    <div className="noteCard">
      <div className="noteHead"><span>{example.kicker}</span><time>{example.time}</time></div>
      <strong>{example.name}</strong>
      <p>{example.summary}</p>
      <dl className="noteRows">
        {example.rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
    </div>
    <figcaption className="caption">{site.homePage.exampleCaption}</figcaption>
  </figure>
}

function Introduction({ preview }: { preview: boolean }) {
  return <section className="hero">
    <div className="bound heroGrid">
      <div className="heroCopy">
        <h1>{site.homePage.titleLines[0]}<br /><span>{site.homePage.titleLines[1]}</span></h1>
        <p className="lead">{site.homePage.lead}</p>
        <div className="heroChoices">
          <a href={preview ? root + "/sam" : "/receptionist"} className="action">Meet Sam</a>
          <a href="#websites" className="action lightAction">See websites</a>
        </div>
        <p className="place">Keller, Texas. I work with businesses here and in nearby towns.</p>
      </div>
      <ExampleNote />
    </div>
  </section>
}

function SamPitch({ full = false, preview }: { full?: boolean; preview: boolean }) {
  const Heading = full ? "h1" : "h2"
  return <section className="section" id="sam">
    <div className="bound split">
      <div className="featureCopy">
        <Heading>{full ? <>When you can’t get to the phone,<br /><span>Sam takes the call.</span></> : <>Meet Sam.<br /><span>Early access.</span></>}</Heading>
        <p>{full ? site.sam.pageLead : site.brand.samTeaser}</p>
        <div className="heroChoices">
          {full ? <><CallDemo /><a href="#setup" className="textLink">How a trial works</a></>
            : <><a href={preview ? root + "/sam" : "/receptionist"} className="action">See how Sam works</a><a href={inboxLink(firstCall, preview)} className="textLink">Open the sample inbox</a></>}
        </div>
        {full && <p className="demoNotice">Sam answers for a fictional HVAC business. I record demo calls, so please use made-up details. <a href="/privacy">Privacy</a></p>}
      </div>
      <div className="stage">
        <Demonstration preview={preview} compact={!full} />
      </div>
    </div>
  </section>
}

function Setup({ preview }: { preview: boolean }) {
  return <>
    <section className="section" id="setup">
      <div className="bound split">
        <div className="featureCopy" id="how">
          <h2>Keep your number.<br /><span>Choose what Sam handles.</span></h2>
          <p>I’ll set up the greeting, hours and services with you. Forward the calls you miss to Sam and review them in the app. Your team still handles booking, prices and payments.</p>
          <a className="textLink" href={(preview ? root : "/sample") + "/overview"}>Try the sample app</a>
        </div>
        <div className="stage">
          <a className="samReceipt" href={inboxLink(firstCall, preview)}>
            <div className="receiptHead"><span>Example callback</span><time>{firstCall.time}</time></div>
            <strong>{firstCall.name}</strong>
            <p>The AC is blowing warm air in Keller. Maya would like a repair visit today.</p>
            <div className="receiptEnd"><span>Call before noon</span><span>Open call</span></div>
          </a>
          <p className="caption">Example call, not a real customer. North Texas Air is a fictional HVAC business.</p>
        </div>
      </div>
      <div className="bound faqBlock">
        <Details />
      </div>
    </section>
    {preview ? <section className="section">
      <div className="bound featureCopy">
        <h2>Try Sam on your line.</h2>
        <p>Try Sam free during early access: seven days or 60 call minutes, whichever comes first. I’ll get your written approval before charging anything.</p>
        <a className="action" href="/contact?interest=sam">Ask about early access</a>
      </div>
    </section> : <section className="section" id="contact">
      <div className="bound inquiryLayout">
        <div className="featureCopy">
          <h2>{site.form.title}</h2>
          <p>Early access. {site.brand.trial}</p>
          <p>{site.form.lead}</p>
        </div>
        <ContactForm initialInterest="sam" samOnly />
      </div>
    </section>}
  </>
}

function Website() {
  return <section id="websites" className="section">
    <div className="bound split">
      <BakerySwitch />
      <div className="featureCopy">
        <h2>Hours, services, and a way to reach you.<br /><span>On the site and on Google.</span></h2>
        <p>I build websites and set up Google Business Profiles so people can find your hours, check your services and get in touch from their phone.</p>
        <p>You’ll get a flat price in writing and a private preview to approve before launch.</p>
        <a className="textLink" href="/websites">See website services</a>
      </div>
    </div>
  </section>
}

function ServicesList() {
  return <section className="section" id="services">
    <div className="bound">
      <div className="featureCopy">
        <h2>Three things I set up<br /><span>for local businesses.</span></h2>
      </div>
      <div className="serviceList">
        {site.homePage.services.map((item) =>
          <a key={item.href} href={item.href}>
            <strong>{item.title}{"aside" in item ? <> <em>{item.aside}</em></> : null}</strong>
            <span>{item.body}</span>
          </a>
        )}
      </div>
    </div>
  </section>
}

function How() {
  return <section className="section" id="how">
    <div className="bound">
      <h2>{site.homePage.howTitle}</h2>
      <ol className="steps">
        {site.homePage.how.map(([title, body]) =>
          <li key={title}><strong>{title}</strong><p>{body}</p></li>
        )}
      </ol>
    </div>
  </section>
}

function HomeQuestions() {
  return <section className="section" id="faq">
    <div className="bound">
      <div className="featureCopy">
        <h2>Before we start</h2>
        <p>We’ll start with a conversation about your business. I’ll send a written quote, build a private preview and wait for your approval before launch.</p>
      </div>
      <div className="answers">
        {site.brand.questions.map(([title, text, href, link]) =>
          <details key={title}><summary>{title}<span aria-hidden="true" /></summary>
            <p>{text} <a href={href}>{link}</a></p>
          </details>
        )}
      </div>
    </div>
  </section>
}

function Founder({ preview }: { preview: boolean }) {
  return <section id="about" className="section">
    <div className="bound founder">
      <div className="portrait"><Image loading="eager" alt={site.person.photoAlt} src={site.person.photo} width={460} height={460} /></div>
      <div className="featureCopy">
        <h2>I’m Luke Nordin.<br /><span>Keller, Texas.</span></h2>
        <p>{site.brand.founder}</p>
        <p>{site.brand.assistants}</p>
        <div className="heroChoices" id="contact">
          <a className="action" href="/contact">Talk to me</a>
          {!preview && <a className="textLink" href="/luke">More about me</a>}
        </div>
      </div>
    </div>
  </section>
}

export function Marketing({ sam, preview = false }: { sam: boolean; preview?: boolean }) {
  return <BrandPage active={sam ? "sam" : "home"} preview={preview}>
    {sam ? <><SamPitch full preview={preview} /><Setup preview={preview} /></> :
      <><Introduction preview={preview} /><ServicesList /><SamPitch preview={preview} /><Website /><How /><Founder preview={preview} />{!preview && <HomeQuestions />}</>}
  </BrandPage>
}

export function BrandPage({ active = "", preview = false, track = true, children }: { track?: boolean; active?: string; preview?: boolean; children: ReactNode }) {
  return <div className="ml-public">
    <a href="#main" className="ml-skip">Skip to content</a>
    <Header active={active} preview={preview} />
    <main id="main" tabIndex={-1}>{children}</main>
    {!preview && track && <><FirstTouch /><PlaceholderWarning content={site} /></>}
    <footer>
      <div className="bound">
        <a href={preview ? root : "/"} aria-label="Mountline home"><Wordmark /></a>
        <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
        <a href={(preview ? root : "/sample") + "/overview"}>Sample client app</a>
        <a href={preview ? root + "/id" : "/id"}>Mountline ID</a>
        {!preview && <a href="/google-business-profile">Google Business Profile</a>}
        <a href="/privacy">Privacy</a>
      </div>
      {(active === "home" || active === "websites") && <p className="bound" id="credits">
        <span>Bakery photograph by <a href="https://unsplash.com/photos/PlwaAywFII0">Balint Mendlik</a> on Unsplash.</span>
      </p>}
    </footer>
  </div>
}
