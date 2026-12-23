import type { ReactNode } from "react"
import { FirstTouch } from "@/components/site/first-touch"
import { PlaceholderWarning } from "@/components/site/placeholder-warning"
import { ContactForm } from "@/components/marketing/contact-form"
import "./base.css"
import Image from "next/image"
import { ArrowRight, ArrowUpRight, AudioLines, MapPin, PhoneIncoming, Store } from "lucide-react"
import { Wordmark } from "@/components/brand/wordmark"
import { site } from "@/content/site"
import { BakerySwitch, CallDemo, Details } from "./widgets"
import { firstCall } from "./examples"
import { Demonstration, Navigation } from "./demonstration"
import { inboxLink, root } from "./paths"
import "./home.css"
import "./marketing.css"
import "./pages.css"

function Header({ active, preview }: { active: string; preview: boolean }) {
  return <header className="mast">
    <div className="bound">
      <a className="brandLink" href={preview ? root : "/"} aria-label="Mountline home"><Wordmark /></a>
      <nav aria-label="Main">
        <a href={preview ? root + "/sam" : "/receptionist"} aria-current={active === "sam" ? "page" : undefined}>Meet Sam</a>
        <a href={preview ? root + "#websites" : "/websites"} aria-current={active === "websites" ? "page" : undefined}>Websites</a>
        {!preview && <a href="/work" aria-current={active === "work" ? "page" : undefined}>Work</a>}
        <a href={preview ? root + "#about" : "/luke"} aria-current={active === "luke" ? "page" : undefined}>About Luke</a>
      </nav>
      <div className="mastActions">
        <a className="signIn" href={preview ? root + "/id" : "/id"}>Sign in</a>
        <a className="action" href={site.homePage.primaryHref}>{site.homePage.primary} <ArrowUpRight size={16} /></a>
        <Navigation preview={preview} />
      </div>
    </div>
  </header>
}

function Introduction({ preview }: { preview: boolean }) {
  return <section className="lake">
    <div className="lakePhoto" role="img" aria-label="A person on a dock at sunset on Lake Grapevine in North Texas." />
    <div className="skyCopy bound">
      <h1>{site.homePage.titleLines[0]}<br /><em>{site.homePage.titleLines[1]}</em></h1>
      <p>{site.brand.intro[0]}{" "}<br className="wideOnly" />{site.brand.intro[1]}</p>
      <div className="heroChoices">
        <a href={preview ? root + "/sam" : "/receptionist"} className="action"><AudioLines size={19} /> Meet Sam</a>
        <a href="#websites" className="action lightAction">Explore websites</a>
      </div>
    </div>
    <div className="lakeCaption bound">
      <span className="inline"><MapPin size={16} />Lake Grapevine, Texas</span>
      <a href="#credits">Photo by Shiva Shenoy</a>
    </div>
  </section>
}

function SamPitch({ full = false, preview }: { full?: boolean; preview: boolean }) {
  const Heading = full ? "h1" : "h2"
  return <section className={full ? "samIntro" : "samTeaser"} id="sam">
    <div className="bound feature">
      <div className="featureCopy">
        <span className="miniLabel"><AudioLines size={18} />{full ? "Sam · AI receptionist" : "Sam"} <span>·</span> Early access</span>
        <Heading>{full ? <>On the job?<br /><span>Sam picks up.</span></> : <>Meet Sam, your<br />AI receptionist.</>}</Heading>
        <p>{full ? site.brand.samIntro : site.brand.samTeaser}</p>
        <div className="heroChoices">
          {full ? <><CallDemo /><a href="#setup" className="textLink">How it works <ArrowRight size={16} /></a></>
            : <><CallDemo /><a href={preview ? root + "/sam" : "/receptionist"} className="action">Explore Sam <ArrowRight size={17} /></a><a href={inboxLink(firstCall, preview)} className="textLink">See the inbox <ArrowUpRight size={17} /></a></>}
        </div>
        <p className="demoNotice">Sam answers for a fictional HVAC business. I record demo calls, so please use made-up details. Call {site.sam.number}. <a href="/privacy">Privacy</a></p>
      </div>
      <Demonstration preview={preview} compact={!full} />
    </div>
  </section>
}

function Setup({ preview }: { preview: boolean }) {
  return <>
    <section className="samSetup" id="setup">
      <div className="bound feature">
        <div className="featureCopy" id="how">
          <span className="miniLabel"><PhoneIncoming size={17} />Getting started</span>
          <h2>Keep your number.<br />Choose what<br className="setupBreak" /> Sam handles.</h2>
          <p>I’ll set up your greeting, hours and services with you. Forward the calls you miss to Sam and review them in the app. Your team handles booking, prices and payments.</p>
          <a className="textLink" href={(preview ? root : "/sample") + "/overview"}>Try the sample app <ArrowUpRight size={16} /></a>
        </div>
        <div>
          <a className="samReceipt" href={inboxLink(firstCall, preview)}>
            <div className="receiptHead"><span className="inline"><PhoneIncoming size={16} />Example callback</span><time>{firstCall.time}</time></div>
            <strong>{firstCall.name}</strong>
            <p>The AC is blowing warm air in Keller. Maya would like a repair visit today.</p>
            <div className="receiptEnd"><span>Call before noon</span><span className="inline">Open call <ArrowUpRight size={16} /></span></div>
          </a>
          <Details />
        </div>
      </div>
    </section>
    {preview ? <section className="earlyAccess bound">
      <h2>Try Sam on your line.</h2>
      <p>Early access is free for seven days or 60 call minutes, whichever comes first. I’ll get your written approval before charging anything.</p>
      <a className="action" href="/contact?interest=sam">Ask me about early access <ArrowUpRight size={17} /></a>
    </section> : <section className="inquiryLayout bound" id="contact">
      <div className="featureCopy">
        <span className="miniLabel"><AudioLines size={18} />Early access</span>
        <h2>{site.form.title}</h2>
        <p>{site.brand.trial}</p>
        <p>{site.form.lead}</p>
      </div>
      <ContactForm initialInterest="sam" samOnly />
    </section>}
  </>
}

function Website() {
  return <section id="websites" className="webWork">
    <div className="bound feature">
      <BakerySwitch />
      <div className="featureCopy">
        <span className="miniLabel"><Store size={17} />Websites &amp; Google</span>
        <h2>From a local search<br />to your front door.</h2>
        <p>I build websites and set up Google Business Profiles so people can find your hours, check your services and get in touch from their phone.</p>
        <p>You’ll get a flat price in writing and a private preview to approve before launch.</p>
        <a className="textLink" href="/websites">See website services <ArrowRight size={17} /></a>
      </div>
    </div>
  </section>
}

function HomeQuestions() {
  return <section className="bound feature homeAnswers" id="faq">
    <div className="featureCopy" id="how">
      <span className="miniLabel">Working with me</span>
      <h2>Before we start</h2>
      <p>We’ll start with a conversation about your business. I’ll send a written quote, build a private preview and wait for your approval before launch.</p>
      <a className="textLink" href="/contact">Ask me a question <ArrowUpRight size={16} /></a>
    </div>
    <div className="answers">
      {site.brand.questions.map(([title, text, href, link]) =>
        <details key={title}><summary>{title}<span aria-hidden="true" /></summary>
          <p>{text} <a href={href}>{link}</a></p>
        </details>
      )}
    </div>
  </section>
}

function Founder({ preview }: { preview: boolean }) {
  return <section id="about" className="founder bound">
    <div className="portrait"><Image loading="eager" alt={site.person.photoAlt} src={site.person.photo} width={460} height={460} /></div>
    <div className="featureCopy">
      <span className="miniLabel">Founder · Keller, Texas</span>
      <h2>I’m Luke Nordin.</h2>
      <p>{site.brand.founder}</p>
      <p>{site.brand.assistants}</p>
      <div className="heroChoices" id="contact">
        <a className="action" href="/contact">Talk to me <ArrowUpRight size={17} /></a>
        {!preview && <a className="textLink" href="/luke">More about me <ArrowRight size={16} /></a>}
      </div>
    </div>
  </section>
}

export function Marketing({ sam, preview = false }: { sam: boolean; preview?: boolean }) {
  return <BrandPage active={sam ? "sam" : "home"} preview={preview}>
    {sam ? <><SamPitch full preview={preview} /><Setup preview={preview} /></> :
      <><Introduction preview={preview} /><div id="services"><SamPitch preview={preview} /><Website /></div><Founder preview={preview} />{!preview && <HomeQuestions />}</>}
  </BrandPage>
}

export function BrandPage({ active = "", preview = false, track = true, children }: { track?: boolean; active?: string; preview?: boolean; children: ReactNode }) {
  return <div className="direction unified daybreak">
    <div className="studyHome">
      <a href="#main" className="jump">Skip to content</a>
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
          {active === "home" && <span><a href="https://commons.wikimedia.org/wiki/File:Lake_Grapevine_(52551182908).jpg">Lake Grapevine</a> by Shiva Shenoy · <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a> · Cropped with a gradient overlay.</span>}
          <span>Bakery photograph by <a href="https://unsplash.com/photos/PlwaAywFII0">Balint Mendlik</a> on Unsplash.</span>
        </p>}
      </footer>
    </div>
  </div>
}
