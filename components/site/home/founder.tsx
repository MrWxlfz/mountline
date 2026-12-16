import Image from "next/image"
import { mailtoHref, site } from "@/content/site"

export function Founder() {
  const { about, person, contact } = site
  return (
    <section className="sf-section" id="about">
      <div className="sf-wrap sf-founder">
        <div>
          <header className="rv">
            <h2>{about.title}</h2>
            <p className="sf-note">{about.sign}</p>
          </header>
          <div className="sf-prose rv">
            {about.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
          <p className="sf-note rv"><a className="sf-text sf-hit" href={mailtoHref}>{contact.email}</a></p>
        </div>
        <aside className="rv">
          <Image
            className="sf-portrait"
            src={person.photo}
            alt={person.photoAlt}
            width={512}
            height={512}
          />
          <p className="sf-sign">
            <strong>{person.name}</strong>
            <small>{person.town}</small>
          </p>
        </aside>
      </div>
    </section>
  )
}
