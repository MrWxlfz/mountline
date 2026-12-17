import Image from "next/image"
import { ArrowRight, ArrowUpRight, AudioLines, MapPin, PhoneIncoming, Store } from "lucide-react"
import { Wordmark } from "@/components/brand/wordmark"
import { site } from "@/content/site"
import { BakerySwitch, CallDemo, Details } from "../experiences"
import { firstCall } from "../examples"
import { Demonstration, Navigation } from "./demonstration"
import { inboxLink, root } from "./paths"
import "../home.css"
import "./marketing.css"

function Header({ sam }: { sam: boolean }) {
  return <header className="mast">
    <div className="bound">
      <a className="brandLink" href={root} aria-label="Mountline home"><Wordmark /></a>
      <nav aria-label="Main">
        <a href={root + "/sam"} aria-current={sam ? "page" : undefined}>Meet Sam</a>
        <a href={root + "#websites"}>Websites</a>
        <a href={root + "#about"}>About Luke</a>
      </nav>
      <div className="mastActions">
        <a className="signIn" href={root + "/id"}>Sign in</a>
        <a className="action" href="/contact">Talk to Luke <ArrowUpRight size={16} /></a>
        <Navigation />
      </div>
    </div>
  </header>
}

function Introduction() {
  return <section className="lake">
    <div className="lakePhoto" role="img" aria-label="A person on a dock at sunset on Lake Grapevine in North Texas." />
    <div className="skyCopy bound">
      <h1>Your next customer<br /><em>is calling.</em></h1>
      <p>I build websites for North Texas businesses.{" "}<br className="wideOnly" />When you’re busy, my AI receptionist Sam takes the call.</p>
      <div className="heroChoices">
        <a href={root + "/sam"} className="action"><AudioLines size={19} /> Meet Sam</a>
        <a href="#websites" className="action lightAction">Explore websites</a>
      </div>
    </div>
    <div className="lakeCaption bound">
      <span className="inline"><MapPin size={16} />Lake Grapevine, Texas</span>
      <a href="#credits">Photo by Shiva Shenoy</a>
    </div>
  </section>
}

function SamPitch({ full = false }: { full?: boolean }) {
  const Heading = full ? "h1" : "h2"
  return <section className={full ? "samIntro" : "samTeaser"} id="sam">
    <div className="bound feature">
      <div className="featureCopy">
        <span className="miniLabel"><AudioLines size={18} />{full ? "Sam · AI receptionist" : "Sam"} <span>·</span> Early access</span>
        <Heading>{full ? <>On the job?<br /><span>Sam picks up.</span></> : <>Meet Sam, your<br />AI receptionist.</>}</Heading>
        <p>{full ? "My AI receptionist answers questions and tells you who needs a call back." : "When you can’t get to the phone, Sam finds out who’s calling, what they need and when to reach them. You get a short note in your Mountline inbox."}</p>
        <div className="heroChoices">
          {full ? <><CallDemo /><a href="#setup" className="textLink">How it works <ArrowRight size={16} /></a></>
            : <><a href={root + "/sam"} className="action">Explore Sam <ArrowRight size={17} /></a><a href={inboxLink(firstCall)} className="textLink">See the inbox <ArrowUpRight size={17} /></a></>}
        </div>
        {full && <p className="demoNotice">Sam answers for a fictional AC company. I record demo calls, so please use made-up details. <a href="/privacy">Privacy</a></p>}
      </div>
      <Demonstration compact={!full} />
    </div>
  </section>
}

function Setup() {
  return <>
    <section className="samSetup" id="setup">
      <div className="bound feature">
        <div className="featureCopy">
          <span className="miniLabel"><PhoneIncoming size={17} />Getting started</span>
          <h2>Keep your number.<br />Choose what<br className="setupBreak" /> Sam handles.</h2>
          <p>I’ll set up your greeting, hours and services with you. Forward the calls you miss to Sam and review them in the app. Your team handles booking, prices and payments.</p>
          <a className="textLink" href={root + "/overview"}>Try the sample app <ArrowUpRight size={16} /></a>
        </div>
        <div>
          <a className="samReceipt" href={inboxLink(firstCall)}>
            <div className="receiptHead"><span className="inline"><PhoneIncoming size={16} />Example callback</span><time>{firstCall.time}</time></div>
            <strong>{firstCall.name}</strong>
            <p>The AC is blowing warm air in Keller. Maya would like a repair visit today.</p>
            <div className="receiptEnd"><span>Call before noon</span><span className="inline">Open call <ArrowUpRight size={16} /></span></div>
          </a>
          <Details />
        </div>
      </div>
    </section>
    <section className="earlyAccess bound">
      <h2>Try Sam on your line.</h2>
      <p>Early access is free for seven days or 60 call minutes, whichever comes first. I’ll get your written approval before charging anything.</p>
      <a className="action" href="/contact?interest=sam">Ask me about early access <ArrowUpRight size={17} /></a>
    </section>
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

function Founder() {
  return <section id="about" className="founder bound">
    <div className="portrait"><Image loading="eager" alt={site.person.photoAlt} src={site.person.photo} width={460} height={460} /></div>
    <div className="featureCopy">
      <span className="miniLabel">Founder · Keller, Texas</span>
      <h2>I’m Luke Nordin.</h2>
      <p>I’m 15 and I live in Keller, Texas. I started Mountline to help local businesses get found online and take care of callers, even on busy days.</p>
      <p>I oversee every project and handle updates. When an AI assistant writes to you, it identifies itself and I review the message before it goes out.</p>
      <a className="action" href="/contact">Talk to me <ArrowUpRight size={17} /></a>
    </div>
  </section>
}

export function Marketing({ sam }: { sam: boolean }) {
  return <div className="direction unified daybreak">
    <div className="studyHome">
      <a href="#main" className="jump">Skip to content</a>
      <Header sam={sam} />
      <main id="main">
        {sam ? <><SamPitch full /><Setup /></> : <><Introduction /><SamPitch /><Website /><Founder /></>}
      </main>
      <footer>
        <div className="bound">
          <a href={root} aria-label="Mountline home"><Wordmark /></a>
          <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
          <a href={root + "/overview"}>Sample client app</a>
          <a href={root + "/id"}>Mountline ID</a>
          <a href="/privacy">Privacy</a>
        </div>
        {!sam && <p className="bound" id="credits">
          <span><a href="https://commons.wikimedia.org/wiki/File:Lake_Grapevine_(52551182908).jpg">Lake Grapevine</a> by Shiva Shenoy · <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a> · Cropped with a gradient overlay.</span>
          <span>Bakery photograph by <a href="https://unsplash.com/photos/PlwaAywFII0">Balint Mendlik</a> on Unsplash.</span>
        </p>}
      </footer>
    </div>
  </div>
}
