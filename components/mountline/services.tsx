import { ArrowRight, ArrowUpRight, Check, Globe2, MapPin } from "lucide-react"
import { site } from "@/content/site"
import { BrandPage } from "./marketing"
import { BakerySwitch } from "./widgets"

export function Services({ google = false }: { google?: boolean }) {
  const { brand, pricing, websites } = site
  const plan = pricing.plans[google ? 1 : 0]
  const Icon = google ? MapPin : Globe2
  const contact = "/contact?interest=" + (google ? "google" : "website")
  const questions = google ? [
    ["Can you update an existing profile?", "Yes. I’ll help you review the listing, correct outdated information and add photos and services you approve."],
    ["Who verifies my business?", "Google decides how to verify a listing. I’ll guide you through the steps, but only Google can approve it or decide where it ranks."],
    ["Do I need a website?", "You can start with a profile. If you already have a website, I’ll connect it so people can learn more before they call."],
    websites.faq[0], websites.faq[5],
  ] : websites.faq
  return <BrandPage active="websites">
    <section className={google ? "webWork serviceHero profileService" : "webWork serviceHero"}>
      <div className="feature bound">
        <div className="featureCopy">
          <span className="miniLabel"><Icon size={17} />{plan.name}{!google && " design"}</span>
          <h1>{google ? brand.googleTitle : websites.title}</h1>
          <p>{google ? brand.googleLead : websites.lead}</p>
          <div className="heroChoices">
            <a className="action" href={contact}>Ask for a quote <ArrowUpRight size={17} /></a>
            <a className="textLink" href={google ? "#included" : "/work"}>{google ? "What’s included" : "See my work"} <ArrowRight size={16} /></a>
          </div>
        </div>
        <BakerySwitch initialGoogle={google} />
      </div>
    </section>
    <section className="bound feature serviceDetail" id="included">
      <div className="featureCopy" id="pricing">
        <span className="miniLabel">Scope and pricing</span>
        <h2>What’s included</h2>
        <ul>{plan.includes.map(item => <li key={item}><Check size={17} />{item}</li>)}</ul>
        <p>I’ll send you a flat price in writing before I start. {google ? "You keep control of your listing." : "You’ll get a private preview to review before I publish your site."}</p>
        <a className="textLink" href={contact}>Tell me about your business <ArrowUpRight size={16} /></a>
      </div>
      <div className="answers" id="faq">
        {questions.map(([question, answer]) => <details key={question}><summary>{question}<span aria-hidden="true" /></summary><p>{answer}</p></details>)}
      </div>
    </section>
    <aside className="secondService bound" id={google ? "websites" : "google"}>
      <div><Icon size={21} /><h2>{google ? "Ready for a website?" : "Need help with Google Maps?"}</h2></div>
      <a href={google ? "/websites" : "/google-business-profile"} className="action">{google ? "Website design" : "Google Business Profile"} <ArrowRight size={16} /></a>
    </aside>
  </BrandPage>
}

export function OtherConcepts() {
  return <div className="moreConcepts">
    {site.card.demos.items.filter(item => !item.unpublished).map(item =>
      <a key={item.href} href={item.href} target="_blank" rel="noreferrer" className="textLink">{item.title} <ArrowUpRight size={16} /></a>
    )}
  </div>
}
