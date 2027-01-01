import { site } from "@/content/site"
import { BrandPage } from "./marketing"
import { BakerySwitch } from "./widgets"

export function Services({ google = false }: { google?: boolean }) {
  const { brand, pricing, websites } = site
  const plan = pricing.plans[google ? 1 : 0]
  const contact = "/contact?interest=" + (google ? "google" : "website")
  const questions = google ? [
    ["Can you update an existing profile?", "Yes. I’ll help you review the listing, correct outdated information and add photos and services you approve."],
    ["Who verifies my business?", "Google decides how to verify a listing. I’ll guide you through the steps, but only Google can approve it or decide where it ranks."],
    ["Do I need a website?", "You can start with a profile. If you already have a website, I’ll connect it so people can learn more before they call."],
    websites.faq[0], websites.faq[5],
  ] : websites.faq
  return <BrandPage active="websites">
    <section className="serviceHero">
      <div className="bound split">
        <div className="featureCopy">
          <h1>{google ? <>Make it easy to find you.<br /><span>On Search and Maps.</span></> : <>A site that sounds like your shop.<br /><span>Clear on a phone.</span></>}</h1>
          <p className="lead">{google ? brand.googleLead : websites.lead}</p>
          <div className="heroChoices">
            <a className="action" href={contact}>Ask for a quote</a>
            <a className="textLink" href={google ? "#included" : "/work"}>{google ? "What’s included" : "See my work"}</a>
          </div>
        </div>
        <BakerySwitch initialGoogle={google} />
      </div>
    </section>
    <section className="section" id="included">
      <div className="bound split" id="pricing">
        <div className="featureCopy">
          <h2>What’s included</h2>
          <ul className="included">{plan.includes.map(item => <li key={item}>{item}</li>)}</ul>
          <p>I’ll send you a flat price in writing before I start. {google ? "You keep control of your listing." : "You’ll get a private preview to review before I publish your site."}</p>
          <a className="textLink" href={contact}>Tell me about your business</a>
        </div>
        {google ? <div className="featureCopy">
          <h2>A few straight answers</h2>
          <div className="answers" id="faq">
            {questions.map(([question, answer]) => <details key={question}><summary>{question}<span aria-hidden="true" /></summary><p>{answer}</p></details>)}
          </div>
        </div> : null}
      </div>
      {!google && <div className="bound faqBlock" id="faq">
        <h2>Questions I hear before a site starts</h2>
        <div className="answers">
          {questions.map(([question, answer]) => <details key={question}><summary>{question}<span aria-hidden="true" /></summary><p>{answer}</p></details>)}
        </div>
      </div>}
    </section>
    <aside className="secondService bound" id={google ? "websites" : "google"}>
      <h2>{google ? "Need a website as well?" : "Need the Google listing cleaned up too?"}</h2>
      <a href={google ? "/websites" : "/google-business-profile"} className="action">{google ? "Website design" : "Google Business Profile"}</a>
    </aside>
  </BrandPage>
}

export function OtherConcepts() {
  return <div className="moreConcepts">
    {site.card.demos.items.filter(item => !item.unpublished).map(item =>
      <a key={item.href} href={item.href} target="_blank" rel="noreferrer" className="textLink">{item.title}</a>
    )}
  </div>
}
