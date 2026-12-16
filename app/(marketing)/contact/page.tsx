import { Liquid } from "@/components/system/liquid"
import { Container } from "@/components/system/layout"
import { ContactForm } from "@/components/marketing/contact-form"
import { PublicPage, pageMetadata } from "@/components/site/public-page"
import { demoFixtureEnabled } from "@/lib/demo/fixture-mode"
import { mailtoHref, site } from "@/content/site"

const copy = site.contactPage

export const metadata = pageMetadata("/contact", site.contact.title, site.contact.lead)

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ interest?: string; preview?: string }> }) {
  const query = await searchParams
  const preview = demoFixtureEnabled() ? query.preview : undefined
  const initialStatus = preview === "success" ? "success" : preview === "error" ? "error" : "idle"
  return (
    <PublicPage fresh>
      <section className="hero">
        <Liquid variant="hero" />
        <Container size="text">
          <div className="hero-copy">
            <h1 className="t-title-1">{site.contact.title}</h1>
            <p className="t-lead">{site.contact.lead}</p>
          </div>
        </Container>
      </section>
      <section className="section">
        <Container size="text">
          <ContactForm initialInterest={query.interest} initialStatus={initialStatus} initialName={initialStatus === "success" ? "Jordan" : ""} />
          <p className="t-body">
            {copy.prefer} <a className="text-link" href={mailtoHref}>{site.contact.email}</a>
          </p>
        </Container>
      </section>
    </PublicPage>
  )
}
