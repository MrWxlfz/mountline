import { Services } from "@/components/mountline/services"
import { pageMetadata } from "@/components/site/public-page"
import { site } from "@/content/site"

export const metadata = pageMetadata("/websites", site.websites.title, site.websites.lead)

export default function Page() {
  return <Services />
}
