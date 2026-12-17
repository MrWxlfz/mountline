import { Services } from "@/components/mountline/services"
import { pageMetadata } from "@/components/site/public-page"
import { site } from "@/content/site"

export const metadata = pageMetadata("/google-business-profile", "Google Business Profile services", site.brand.googleLead)

export default function Page() {
  return <Services google />
}
