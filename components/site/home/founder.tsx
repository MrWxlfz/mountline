import { MountlineMark } from "@/components/brand/wordmark"
import { mailtoHref, site } from "@/content/site"

export function Founder() {
  const { about, person, contact } = site
  return (
    <section className="band plain founder" id="about">
      <div className="wrap">
        <p className="eyebrow rv">{about.eyebrow}</p>
        <div className="founder-grid">
          <h2 className="rv">{about.title}</h2>
          <div className="rv">
            {about.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
        </div>
        <div className="signature rv">
          <MountlineMark strokeWidth={2.2} />
          <span>
            <strong>{person.name}</strong>
            <small>{person.town}</small>
          </span>
          <a className="text-link hit" href={mailtoHref}>{contact.email}</a>
        </div>
      </div>
    </section>
  )
}
