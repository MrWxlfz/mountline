import Image from "next/image"
import { PublicPage, pageMetadata } from "@/components/site/public-page"
import { OtherConcepts } from "@/components/mountline/services"
import { CallDemo } from "@/components/mountline/widgets"
import { mailtoHref, site } from "@/content/site"

export const metadata = pageMetadata("/luke", site.person.name, site.card.line)

export default function LukePage() {
  return <PublicPage active="luke">
    <section className="hero">
      <div className="bound founder">
        <div className="portrait"><Image priority alt={site.person.photoAlt} src={site.person.photo} width={540} height={540} /></div>
        <div className="featureCopy">
          <h1>I’m Luke Nordin.<br /><span>I live in Keller.</span></h1>
          <p>{site.brand.founder}</p>
          <p>{site.brand.assistants}</p>
          <div className="heroChoices">
            <a href={mailtoHref} className="action">Email me</a>
            <a className="textLink" href="/luke-nordin.vcf" download="Luke-Nordin.vcf">Save contact</a>
          </div>
        </div>
      </div>
    </section>
    <section className="section">
      <div className="bound split">
        <div className="featureCopy">
          <h2>Try a call with Sam.</h2>
          <p>I record calls to this fictional HVAC business to improve Sam. Please use made-up details. Early access.</p>
          <div className="heroChoices"><CallDemo label="Call Sam" /><a href="/receptionist" className="textLink">How Sam works</a></div>
        </div>
        <div className="featureCopy">
          <h2>Concept websites</h2>
          <p>These are designs I made to show a trade, not client sites.</p>
          <OtherConcepts />
          <a className="textLink" href="/work">View all my work</a>
        </div>
      </div>
    </section>
  </PublicPage>
}
