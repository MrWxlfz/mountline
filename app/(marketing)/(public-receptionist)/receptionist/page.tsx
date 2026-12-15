import { Faq } from "@/components/site/home/faq"
import { Hero } from "@/components/site/home/hero"
import { HowSamWorks, Trial } from "@/components/site/home/how-it-works"
import { PublicPage, pageMetadata } from "@/components/site/public-page"
import { RequestSection } from "@/components/site/sam-form"
import { site } from "@/content/site"

export const metadata = pageMetadata("/receptionist", site.sam.pageTitle, site.sam.pageLead)

export default function ReceptionistPage() {
  return (
    <PublicPage>
      <Hero />
      <HowSamWorks full />
      <Trial />
      <RequestSection />
      <Faq page="sam" />
    </PublicPage>
  )
}
