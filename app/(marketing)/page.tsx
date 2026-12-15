import { FinalCta } from "@/components/site/home/final-cta"
import { Founder } from "@/components/site/home/founder"
import { Hero } from "@/components/site/home/hero"
import { Keller } from "@/components/site/home/keller"
import { Offers } from "@/components/site/home/offers"
import { Problem } from "@/components/site/home/problem"
import { PublicPage, pageMetadata } from "@/components/site/public-page"
import { site } from "@/content/site"

export const metadata = pageMetadata("/", "A Keller business, easy to find.", site.metadata.description)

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
      <Problem />
      <Offers />
      <Keller />
      <Founder />
      <FinalCta />
    </PublicPage>
  )
}
