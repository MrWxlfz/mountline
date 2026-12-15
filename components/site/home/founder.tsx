import { MountlineMark } from "@/components/brand/wordmark"
import { mailtoHref, site } from "@/content/site"

const pull = "I'm 15, I live in Keller"

export function Founder() {
  const { about, person, contact } = site
  const [first, ...rest] = about.body
  const continues = first.startsWith(`${pull}, `)
  const pullLine = continues ? `${pull},` : pull
  const continuation = continues ? first.slice(pull.length + 2) : first
  const paragraphs = continues ? [continuation, ...rest] : about.body

  return (
    <section className="band forest founder" id="about">
      <div className="wrap">
        <div className="founder-inner">
          <header className="founder-head rv">
            <p className="eyebrow">{about.eyebrow}</p>
            <h2>{about.title}</h2>
          </header>
          <p className="pull rv">{pullLine}</p>
          <div className="prose rv">
            {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
          <div className="signature rv">
            <MountlineMark strokeWidth={2.2} />
            <span>
              <strong>{person.name}</strong>
              <small>{about.sign}</small>
            </span>
          </div>
          <p className="founder-mail rv"><a className="text-link hit" href={mailtoHref}>{contact.email}</a></p>
        </div>
      </div>
    </section>
  )
}
