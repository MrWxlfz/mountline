import Image from "next/image"
import { ArrowUpRight, ContactRound, Mail } from "lucide-react"
import { PublicPage, pageMetadata } from "@/components/site/public-page"
import { OtherConcepts } from "@/components/mountline/services"
import { CallDemo } from "@/components/mountline/widgets"
import { mailtoHref, site } from "@/content/site"

export const metadata = pageMetadata("/luke", site.person.name, site.card.line)

export default function LukePage() {
  return <PublicPage active="luke">
    <section className="profileWash">
      <div className="founder bound profileIntro">
        <div className="portrait"><Image priority alt={site.person.photoAlt} src={site.person.photo} width={540} height={540} /></div>
        <div className="featureCopy">
          <span className="miniLabel">Founder · Mountline</span>
          <h1>I’m Luke Nordin.</h1>
          <p>{site.brand.founder}</p>
          <p>{site.brand.assistants}</p>
          <div className="heroChoices">
            <a href={mailtoHref} className="action"><Mail size={17} />Email me</a>
            <a className="textLink" href="/luke-nordin.vcf" download="Luke-Nordin.vcf"><ContactRound size={18} />Save contact</a>
          </div>
        </div>
      </div>
    </section>
    <section className="bound feature serviceDetail">
      <div className="featureCopy">
        <span className="miniLabel">AI receptionist</span>
        <h2>Try a call with Sam.</h2>
        <p>I record calls to this fictional HVAC business to improve Sam. Please use made-up details.</p>
        <div className="heroChoices"><CallDemo label="Call Sam" /><a href="/receptionist" className="textLink">How Sam works <ArrowUpRight size={16} /></a></div>
      </div>
      <div className="featureCopy">
        <span className="miniLabel">Concept websites</span>
        <h2>Explore my designs.</h2>
        <OtherConcepts />
        <a className="textLink" href="/work">View all my work <ArrowUpRight size={16} /></a>
      </div>
    </section>
  </PublicPage>
}
