import { About } from "@/components/site/home/about"
import { Faq } from "@/components/site/home/faq"
import { FinalCta } from "@/components/site/home/final-cta"
import { Hero } from "@/components/site/home/hero"
import { HowSamWorks, Trial } from "@/components/site/home/how-it-works"
import { Pricing } from "@/components/site/home/pricing"
import { Towns } from "@/components/site/home/towns"
import { Websites } from "@/components/site/home/what-i-do"
import { PublicPage, pageMetadata } from "@/components/site/public-page"
import { RequestSection } from "@/components/site/sam-form"
import { site } from "@/content/site"

export const metadata = pageMetadata("/", site.sam.pageTitle, site.sam.lead)

// What search engines read about the business. Facts only: no ratings, reviews, or prices.
const businessJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: site.name,
  url: site.url,
  email: site.contact.email,
  description: site.metadata.description,
  founder: { "@type": "Person", name: site.person.name },
  address: { "@type": "PostalAddress", addressLocality: "Keller", addressRegion: "TX", addressCountry: "US" },
  areaServed: [...site.towns.items.map((town) => town.name), "Dallas–Fort Worth"].map((name) => ({ "@type": "Place", name })),
}

export default function Home() {
  return (
    <PublicPage home example>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(businessJsonLd) }} />
      <Hero home />
      <HowSamWorks />
      <Trial />
      <RequestSection />
      <Websites />
      <Pricing />
      <About />
      <Towns />
      <Faq page="home" />
      <FinalCta />
    </PublicPage>
  )
}
