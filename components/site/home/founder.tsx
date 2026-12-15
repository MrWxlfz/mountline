import { MountlineMark } from "@/components/brand/wordmark"
import { mailtoHref, site } from "@/content/site"

export function Founder() {
  const { about, person, contact } = site
  return (
    <section className="band paper founder" id="about">
      <div className="wrap founder-grid">
        <div className="founder-copy">
          <header className="founder-head rv">
            <p className="eyebrow">{about.eyebrow}</p>
            <h2>{about.title}</h2>
          </header>
          <div className="prose rv">
            {about.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
          <p className="founder-mail rv"><a className="text-link hit" href={mailtoHref}>{contact.email}</a></p>
        </div>
        <aside className="founder-sign rv">
          <span className="founder-mark" aria-hidden="true"><MountlineMark strokeWidth={1.4} /></span>
          <p className="signature">
            <strong>{person.name}</strong>
            <small>{about.sign}</small>
          </p>
        </aside>
      </div>
    </section>
  )
}
