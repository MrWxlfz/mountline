import { PublicPage, pageMetadata } from "@/components/site/public-page"
import { Faq } from "@/components/site/home/faq"
import { Pricing } from "@/components/site/home/pricing"
import { WebsiteDetails, Websites } from "@/components/site/home/what-i-do"
import { ArrowRightIcon } from "@/components/site/icons"
import { site } from "@/content/site"

export const metadata = pageMetadata("/websites", site.websites.title, site.websites.lead)

export default function WebsitesPage() {
  return (
    <PublicPage example>
      <Websites full />
      <WebsiteDetails />
      <Pricing />
      <Faq page="websites" />
      <div className="web-closing rv">
        <a className="btn btn-dark btn-lg hit" href="/contact">{site.websites.ask}<ArrowRightIcon /></a>
      </div>
    </PublicPage>
  )
}
