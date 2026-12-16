import { CallSummary } from "@/components/system/demonstration"
import { Liquid } from "@/components/system/liquid"
import { Button } from "@/components/system/button"
import { TextLink } from "@/components/system/button"
import { Container } from "@/components/system/layout"
import { PublicPage, pageMetadata } from "@/components/site/public-page"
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
    <PublicPage fresh>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(businessJsonLd) }} />
      <section className="hero">
        <Liquid variant="hero" />
        <Container>
          <div className="hero-grid">
            <div className="hero-copy rise">
              <h1 className="t-display">
                {home.titleLines.map((line) => <span className="display-line" key={line}>{line}</span>)}
              </h1>
              <p className="t-lead">{home.lead}</p>
              <div className="hero-actions">
                <Button href={home.primaryHref} variant="primary" size="lg">{home.primary}</Button>
                <Button href={site.sam.tel} variant="secondary" size="lg">{home.secondary}</Button>
              </div>
              <p className="t-footnote tone-secondary hero-note">{home.disclosure}</p>
            </div>
            <figure className="hero-demo rise rise-2">
              <CallSummary
                kicker={home.example.kicker}
                time={home.example.time}
                name={home.example.name}
                summary={home.example.summary}
                rows={home.example.rows}
              />
              <figcaption className="t-footnote tone-secondary">{home.exampleCaption}</figcaption>
            </figure>
          </div>
        </Container>
      </section>

      <section className="section" data-layout="definition" id="services">
        <Container>
          <div className="section-grid">
            <h2 className="t-title-2">{home.servicesTitle}</h2>
            <div className="services">
              {home.services.map((service) => (
                <article className="svc" key={service.title}>
                  <h3 className="t-title-3">
                    {service.title}
                    {"aside" in service && service.aside ? <span className="t-footnote tone-secondary">{service.aside}</span> : null}
                  </h3>
                  <div className="svc-copy">
                    <p className="t-body">{service.body}</p>
                    <TextLink href={service.href}>{service.link}</TextLink>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section className="section" id="how">
        <Container>
          <h2 className="t-title-2 section-head">{home.howTitle}</h2>
          <div className="steps">
            {home.how.map(([title, body], index) => (
              <article key={title}>
                <p className="t-footnote tone-secondary">{index + 1}</p>
                <h3 className="t-title-3">{title}</h3>
                <p className="t-body">{body}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="section" id="about">
        <Container>
          <div className="about">
            <img src={site.person.photo} alt={site.person.photoAlt} />
            <div className="stack gap-4">
              <h2 className="t-title-2">{home.aboutTitle}</h2>
              {home.about.map((paragraph) => <p className="t-body" key={paragraph}>{paragraph}</p>)}
              <p className="t-footnote tone-secondary">{home.aboutNote}</p>
            </div>
          </div>
        </Container>
      </section>

      <section className="band">
        <Liquid variant="band" />
        <Container>
          <div className="band-in">
            <h2 className="t-title-2">{home.closeTitle}</h2>
            <Button href={home.primaryHref} variant="primary" size="lg">{home.primary}</Button>
            <p className="t-footnote tone-secondary">
              Or email <a className="text-link" href={`mailto:${site.contact.email}`}>{site.contact.email}</a>.
            </p>
          </div>
        </Container>
      </section>
    </PublicPage>
  )
}
