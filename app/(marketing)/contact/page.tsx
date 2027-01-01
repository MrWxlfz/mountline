import { ContactForm } from "@/components/marketing/contact-form"
import { PublicPage, pageMetadata } from "@/components/site/public-page"
import { demoFixtureEnabled } from "@/lib/demo/fixture-mode"
import { mailtoHref, site } from "@/content/site"

export const metadata = pageMetadata("/contact", site.contact.title, site.contact.lead)

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ interest?: string; preview?: string }> }) {
  const query = await searchParams
  const preview = demoFixtureEnabled() ? query.preview : undefined
  const initialStatus = preview === "success" ? "success" : preview === "error" ? "error" : "idle"
  return (
    <PublicPage active="contact">
      <section className="contactGrid bound">
        <div className="featureCopy">
          <h1>Tell me about<br /><span>your business.</span></h1>
          <p className="lead">{site.contact.lead}</p>
          <p>Prefer email? <a className="textLink" href={mailtoHref}>{site.contact.email}</a></p>
          <p className="demoNotice">If you want to hear Sam first, call {site.sam.number}. You’ll reach a fictional HVAC business, and the call is recorded.</p>
        </div>
        <ContactForm initialInterest={query.interest} initialStatus={initialStatus} initialName={initialStatus === "success" ? "Jordan" : ""} />
      </section>
    </PublicPage>
  )
}
