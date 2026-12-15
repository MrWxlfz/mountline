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
        <RequestSection compact />
      </div>
      <section className="band forest contact-aside">
        <div className="wrap">
          <p className="eyebrow">{site.footer.area}</p>
          <p className="aside-mail"><a className="hit" href={mailtoHref}>{contact.email}</a></p>
          <p>{contact.note}</p>
          <HearSam />
        </div>
      </section>
    </PublicPage>
  )
}
