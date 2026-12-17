import { Mail } from "lucide-react"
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
    <PublicPage>
      <section className="contactWash">
        <div className="inquiryLayout bound">
          <div className="featureCopy">
            <span className="miniLabel">Contact Luke · Keller, Texas</span>
            <h1>{site.contact.title}</h1>
            <p>{site.contact.lead}</p>
            <a className="textLink" href={mailtoHref}><Mail size={17} />{site.contact.email}</a>
          </div>
          <ContactForm initialInterest={query.interest} initialStatus={initialStatus} initialName={initialStatus === "success" ? "Jordan" : ""} />
        </div>
      </section>
    </PublicPage>
  )
}
