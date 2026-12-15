import Image from "next/image"
import { mailtoHref, site } from "@/content/site"

export function Founder() {
  const { about, person, contact } = site
  return (
    <section className="band paper founder" id="about">
      <div className="wrap founder-grid">
        <div className="founder-copy">
          <header className="founder-head rv">
            <h2>{about.title}</h2>
          </header>
          <div className="prose rv">
            {about.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
          <p className="founder-mail rv"><a className="text-link hit" href={mailtoHref}>{contact.email}</a></p>
        </div>
        <aside className="founder-sign rv">
          <Image
            className="founder-photo"
            src={person.photo}
            alt={person.photoAlt}
            width={512}
            height={512}
            priority
          />
          <p className="signature">
            <strong>{person.name}</strong>
            <small>{about.sign}</small>
          </p>
        </aside>
      </div>
    </section>
  )
}
