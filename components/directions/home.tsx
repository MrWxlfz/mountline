import Image from "next/image"
import Link from "next/link"
import { ArrowDown, ArrowRight, ArrowUpRight, Clock3, MapPin, PhoneIncoming, Wheat } from "lucide-react"
import { Wordmark } from "@/components/brand/wordmark"
import { site } from "@/content/site"
import { BakerySwitch, CallDemo, CallStory, Conversation, Details, MenuButton, StreetSigns } from "./experiences"
import type { Direction } from "@/components/mountline/shared"
import "@/components/mountline/home.css"

function Masthead({ direction }: { direction: Direction }) {
  return (
    <header className="mast">
      <div className="bound">
        <a className="brandLink" href={`/directions/${direction}`} aria-label="Mountline home"><Wordmark /></a>
        <nav aria-label="Main">
          <a href="#sam">Meet Sam</a>
          <a href="#websites">Websites</a>
          <a href="#about">About</a>
        </nav>
        <div className="mastActions">
          <Link prefetch={false} className="signIn" href="/id">Sign in</Link>
          <a className="action" href="/contact">Talk to Luke <ArrowUpRight size={16} /></a>
          <MenuButton direction={direction} />
        </div>
      </div>
    </header>
  )
}

function Daybreak() {
  return (
    <>
      <section className="skyline">
        <div className="town"><StreetSigns /></div>
        <div className="skyCopy bound">
          <h1>Your next customer<br /><em>is calling.</em></h1>
          <p>I build websites for local businesses in North Texas. When you’re busy, my AI receptionist Sam takes the call.</p>
          <div className="heroChoices">
            <a href="#sam" className="action">Meet Sam <ArrowDown size={17} /></a>
            <a href="#websites" className="action lightAction">Explore websites</a>
          </div>
        </div>
      </section>
      <section id="sam" className="feature bound">
        <div className="featureCopy">
          <span className="miniLabel"><PhoneIncoming size={17} /> Sam · Early access</span>
          <h2>You’re on a job.<br /><em>Sam picks up.</em></h2>
          <p>Sam answers in your business’s name, handles common questions and sends you a note with the caller’s details. You call back when you’re free.</p>
          <div className="heroChoices">
            <CallDemo label="Call Sam" />
            <Link className="textLink" href="/directions/daybreak/overview">Open sample app <ArrowUpRight size={16} /></Link>
          </div>
          <DemoNotice />
          <Details />
        </div>
        <Conversation />
      </section>
    </>
  )
}

function DemoNotice() {
  return (
    <p className="demoNotice">
      Talk to Sam, an AI receptionist for a fictional HVAC business. Demo calls are recorded. <a href="/privacy">Privacy</a>
    </p>
  )
}

function Frequency() {
  return (
    <>
      <section className="signalHero bound" aria-label="Sam, AI receptionist">
        <div className="signalCopy">
          <span className="miniLabel"><span className="signalDot" />Sam &nbsp;/&nbsp; Early access</span>
          <h1>On the job?<br /><span>Sam picks up.</span></h1>
          <p>My AI receptionist answers when you’re busy, takes a message and sends you the details to call back.</p>
          <div className="heroChoices">
            <CallDemo label="Call the demo" />
            <a className="textLink" href="#sam">How it works <ArrowDown size={17} /></a>
          </div>
          <DemoNotice />
        </div>
        <CallStory />
      </section>
      <section className="frequencyProcess bound" id="sam">
        <div className="featureCopy">
          <span className="miniLabel">01 &nbsp;/&nbsp; The handoff</span>
          <h2>From the first ring<br /><span>to your next call.</span></h2>
          <p>I set up Sam with your business hours, services and answers. Forward the calls you miss and see each request in your Mountline app.</p>
          <a className="textLink" href="/contact?interest=sam">Ask me about early access <ArrowRight size={17} /></a>
        </div>
        <div>
          <Link href="/directions/frequency/overview" className="noteTile">
            <div><PhoneIncoming size={18} /><span>Example callback</span><time>10:42 AM</time></div>
            <strong>Maya Rivera</strong>
            <p>AC blowing warm air in Keller. Call before noon to discuss a visit today.</p>
            <span>Open in sample inbox <ArrowUpRight size={16} /></span>
          </Link>
          <Details />
        </div>
      </section>
    </>
  )
}

function WebsitePair() {
  return (
    <figure className="sitePair">
      <div className="webStage" aria-hidden="true">
        <div className="desktopSite">
          <div className="browserLine"><i /><i /><i /><span>oakandember.example</span></div>
          <div className="bakeryBrand"><Wheat size={24} />Oak &amp; Ember</div>
          <span className="bakeHero">Warm bread.<br /><em>Early mornings.</em></span>
          <span className="bakeHours">Keller, Texas · Open daily at 7</span>
        </div>
        <div className="localListing">
          <div className="mapSample">
            <svg viewBox="0 0 308 130" preserveAspectRatio="xMidYMid slice" fill="none">
              <path fill="#d4e8d5" d="M0 0H125L49 130H0zM256 82l52-36v84h-69z" />
              <path d="M88 -12 34 147M-16 16l348 105M42 -10l-60 128M160 -10l-47 148M265 -14l-85 168M125 0 87 143M216 -5l-69 148M313 5l-82 136M260 -4l66 28M-8 59l299 86M114 -15l206 83" stroke="white" strokeWidth="5" />
              <path d="M-28 135C95 70 154 70 229 45L342 3" stroke="white" strokeWidth="13" />
              <path d="M-28 135C95 70 154 70 229 45L342 3" stroke="#ffd993" strokeWidth="7" />
              <path d="M291 -10Q232 50 260 85T274 150" stroke="#a0cdef" strokeWidth="8" />
            </svg>
            <MapPin strokeWidth={2} />
          </div>
          <div className="localInfo">
            <b>Oak &amp; Ember</b>
            <small>Bakery in Keller, Texas</small>
            <span><Clock3 size={16} />7 AM – 3 PM</span>
            <span><MapPin size={16} />214 Main Street</span>
          </div>
        </div>
      </div>
      <figcaption>Example website and Google Business Profile for Oak &amp; Ember, a fictional bakery.</figcaption>
    </figure>
  )
}

function WebsiteWork({ light }: { light: boolean }) {
  return (
    <section id="websites" className="webWork">
      <div className={light ? "bound feature" : "bound webSpread"}>
        {light && <BakerySwitch />}
        <div className="featureCopy">
          <span className="miniLabel">{light ? <><MapPin size={17} /> Websites &amp; Google</> : "02  /  Websites & Google"}</span>
          <h2>{light ? <>A front door<br /><em>for your business.</em></> : <>Before the call,<br /><span>there’s a search.</span></>}</h2>
          <div className="webDescription">
            <p>I build phone-friendly websites and set up Google Business Profiles for local businesses. Customers can check your hours, see what you offer and get in touch.</p>
            {light && <p>I’ll send a flat price in writing and a private preview for you to approve before launch.</p>}
            <a className="textLink" href="/websites">See website services <ArrowRight size={17} /></a>
          </div>
        </div>
        {!light && <WebsitePair />}
      </div>
    </section>
  )
}

function Founder({ light }: { light: boolean }) {
  return (
    <section id="about" className="founder bound">
      <div className="portrait">
        <Image loading="eager" alt={site.person.photoAlt} src={site.person.photo} width={460} height={460} />
      </div>
      <div className="featureCopy">
        <span className="miniLabel">{light ? "Founder · Keller, Texas" : "03  /  About Mountline"}</span>
        <h2>I’m Luke <em>Nordin.</em></h2>
        <p>I’m 15 and I live in Keller, Texas. I started Mountline because good local businesses can be hard to reach. Their hours are wrong online, or the phone rings while everyone’s out on a job.</p>
        <p>I oversee each project and stay available for updates. I use AI assistants for some tasks. If one writes to you, it identifies itself and I review the message before it goes out.</p>
        <a className="action" href="/contact">Talk to me <ArrowUpRight size={17} /></a>
      </div>
    </section>
  )
}

export function HomeStudy({ direction }: { direction: Direction }) {
  const light = direction === "daybreak"
  return (
    <div className="studyHome">
      <a href="#main" className="jump">Skip to content</a>
      <Masthead direction={direction} />
      <main id="main">
        {light ? <Daybreak /> : <Frequency />}
        <WebsiteWork light={light} />
        <Founder light={light} />
      </main>
      <footer>
        <div className="bound">
          <Wordmark />
          <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
          <a href={`/directions/${direction}/overview`}>Sample client app</a>
          <Link prefetch={false} href="/id">Mountline ID</Link>
          <a href="/privacy">Privacy</a>
        </div>
      </footer>
    </div>
  )
}
