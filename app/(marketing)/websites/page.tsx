import { Aurora } from "@/components/surface/aurora"
import { PublicPage, pageMetadata } from "@/components/site/public-page"
import { Faq } from "@/components/site/home/faq"
import { Pricing } from "@/components/site/home/pricing"
import { WebsiteDetails, Websites } from "@/components/site/home/what-i-do"
import { site } from "@/content/site"

export const metadata = pageMetadata("/websites", site.websites.title, site.websites.lead)

export default function WebsitesPage() {
  return (
    <PublicPage example>
      <Websites full />
      <WebsiteDetails />
      <Pricing />
      <Faq page="websites" />
      <section className="sf-close">
        <Aurora wash />
        <div className="sf-wrap">
          <h2>{site.websites.title}</h2>
          <div className="sf-actions">
            <a className="sf-btn sf-hit" href="/contact">{site.websites.ask}</a>
          </div>
        </div>
      </section>
    </PublicPage>
  )
}
