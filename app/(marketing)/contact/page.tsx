import { PublicPage, pageMetadata } from "@/components/site/public-page"
import { HearSam } from "@/components/site/home/hero"
import { RequestSection } from "@/components/site/sam-form"
import { mailtoHref, site } from "@/content/site"

const { contact } = site
export const metadata = pageMetadata("/contact", contact.title, contact.lead)

export default function ContactPage() {
  return (
    <PublicPage>
      <div className="contact-page">
        <h1>{contact.title}</h1>
        <p className="lead">{contact.lead}</p>
        <div className="grid-12 contact-grid">
          <RequestSection compact />
          <aside>
            <h2><a className="text-link hit" href={mailtoHref}>{contact.email}</a></h2>
            <p>{contact.note}</p>
            <p className="eyebrow">{site.footer.area}</p>
            <HearSam />
          </aside>
        </div>
      </div>
    </PublicPage>
  )
}
