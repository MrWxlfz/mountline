import { Marketing } from "@/components/mountline/marketing"
import { pageMetadata } from "@/components/site/public-page"
import { site } from "@/content/site"

const home = site.homePage

export const metadata = pageMetadata("/", home.title, site.metadata.description)

const businessJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: site.name,
  url: site.url,
  email: site.contact.email,
  description: site.metadata.description,
  founder: { "@type": "Person", name: site.person.name },
  address: { "@type": "PostalAddress", addressLocality: "Keller", addressRegion: "TX", addressCountry: "US" },
  areaServed: ["Keller", "Southlake", "Roanoke", "Trophy Club", "Colleyville", "Grapevine", "Dallas–Fort Worth"].map((name) => ({ "@type": "Place", name })),
}

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(businessJsonLd) }} />
      <Marketing sam={false} />
    </>
  )
}
