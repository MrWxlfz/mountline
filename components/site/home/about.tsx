import Image from "next/image"
import { mailtoHref, site } from "@/content/site"

export function About() {
  const { about, person } = site
  return (
    <section className="about block-space grid-12" id="about">
      <div className="portrait rv">
        <Image
          src={person.photo}
          alt={person.photoAlt}
          fill
          sizes="(max-width: 980px) calc(100vw - 32px), 562px"
          style={{ objectFit: "cover", objectPosition: "50% 20%" }}
        />
        <div className="tag">
          <span className="av l" aria-hidden="true">{person.initial}</span>
          <span><b>{person.name}</b><span>{person.town}</span></span>
        </div>
      </div>
      <div className="rv">
        <span className="eyebrow">{about.eyebrow}</span>
        <h2>{about.title}</h2>
        {about.body.map((paragraph) => <p className="lead" key={paragraph}>{paragraph}</p>)}
        <div className="btns">
          <a className="text-link hit" href={mailtoHref}>{site.contact.email}</a>
        </div>
      </div>
    </section>
  )
}
