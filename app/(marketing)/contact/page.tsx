import { Aurora } from "@/components/surface/aurora"
import { PublicPage, pageMetadata } from "@/components/site/public-page"
import { HearSam } from "@/components/site/home/hero"
import { RequestSection } from "@/components/site/sam-form"
import { mailtoHref, site } from "@/content/site"

const { contact } = site
export const metadata = pageMetadata("/contact", contact.title, contact.lead)

export default function ContactPage() {
  return (
    <PublicPage>
      <section className="sf-hero sf-hero-short">
        <Aurora wash />
        <div className="sf-wrap sf-narrow">
          <h1>{contact.title}</h1>
          <p className="sf-lead">{contact.lead}</p>
        </div>
      </section>
      <RequestSection compact />
      <section className="sf-section">
        <div className="sf-wrap sf-narrow">
          <p className="sf-kicker">{site.footer.area}</p>
          <p className="sf-lead"><a className="sf-text sf-hit" href={mailtoHref}>{contact.email}</a></p>
          <p className="sf-copy">{contact.note}</p>
          <div className="sf-actions"><HearSam /></div>
        </div>
      </section>
    </PublicPage>
  )
}
