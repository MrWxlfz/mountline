import { FirstTouch } from "@/components/site/first-touch"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { Wordmark } from "@/components/brand/wordmark"
import { ArrowUpRightIcon, CardIcon, GlobeIcon, ServiceIcon } from "@/components/site/icons"
import { RebrandNotice } from "@/components/site/rebrand-notice"
import { RevealObserver } from "@/components/site/reveal-observer"
import { site } from "@/content/site"

const pageUrl = `${site.url}/luke`
const description = site.card.line

export const metadata: Metadata = {
  title: { absolute: "Luke Nordin | Mountline" },
  description,
  alternates: { canonical: "/luke" },
  openGraph: {
    title: "Luke Nordin | Mountline",
    description,
    url: pageUrl,
    siteName: "Mountline",
    type: "profile",
  },
  twitter: {
    card: "summary_large_image",
    title: "Luke Nordin | Mountline",
    description,
  },
}

/** Luke's card. Phone first: photo, name, and four actions. The share image stays in opengraph-image.tsx. */
export default function LukePage() {
  const { card, contact, person, sam } = site
  const emailHref = `mailto:${contact.email}`

  return (
    <div className="mk-card wallet">
      <a href="#main-content" className="mk-skip">{site.skip}</a>
      <div className="col">
        <header className="top">
          <Link className="logo hit" href="/" aria-label={site.home}>
            <Wordmark size={18} mark={{ width: 21, height: 17 }} gap={8} />
          </Link>
          <Link className="top-link hit" href="/">
            {card.homeLink}
            <ArrowUpRightIcon />
          </Link>
        </header>

        <RebrandNotice delay={600} />

        <main id="main-content" tabIndex={-1}>
          <article className="pass">
            <div className="portrait">
              <Image
                src={person.photo}
                alt={person.photoAlt}
                width={512}
                height={512}
                priority
              />
            </div>
            <h1>{person.name}</h1>
            <p className="role">{card.role}</p>
            <p className="place">{card.place}</p>
            <p className="line">{card.line}</p>
            <p className="hello">{card.scanTitle}</p>

            <div className="acts">
              <a className="act pri" href={sam.tel} aria-describedby="sam-note">
                <CardIcon name="call" />
                <span><b>{card.actions.call}</b><small>{sam.number}</small></span>
              </a>
              <p className="disc" id="sam-note">{sam.note}</p>
              <a className="act" href={emailHref}>
                <CardIcon name="email" />
                <span><b>{card.actions.email}</b><small>{contact.email}</small></span>
              </a>
              <Link className="act" href="/">
                <GlobeIcon />
                <span><b>{card.actions.site}</b><small>{card.homeLink}</small></span>
              </Link>
              <a className="act" href="/luke-nordin.vcf" download="Luke-Nordin.vcf">
                <CardIcon name="save" />
                <span><b>{card.actions.save}</b><small>{card.actions.saveDetail}</small></span>
              </a>
            </div>
            <p className="fine">{contact.note}</p>
          </article>

          <section className="rv" aria-labelledby="svcs-h">
            <h2 id="svcs-h">{card.services.title}</h2>
            <div className="svcs">
              {card.services.items.map((svc) => (
                <div className="svc" key={svc.key}>
                  <span className="ic" aria-hidden="true"><ServiceIcon k={svc.key} /></span>
                  <div>
                    <b>{svc.title}{svc.soon ? <small>{svc.soon}</small> : null}</b>
                    <p>{svc.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rv" aria-labelledby="why-h">
            <h2 id="why-h">{card.why.title}</h2>
            <p className="why">{card.why.body}</p>
          </section>

          <section className="rv" aria-labelledby="demos-h">
            <h2 id="demos-h">{card.demos.title}</h2>
            <div className="list">
              {card.demos.items.map((demo) => (
                <a className="row" key={demo.href} href={demo.href} target="_blank" rel="noreferrer">
                  <span className="rt">
                    <b>{demo.title}</b>
                    <span>{demo.unpublished ? card.demos.unpublished : card.demos.kind}</span>
                  </span>
                  {demo.unpublished ? null : (
                    <span className="open">{card.demos.open}<ArrowUpRightIcon grid={12} /></span>
                  )}
                </a>
              ))}
            </div>
            <p className="note">{card.demos.note}</p>
          </section>

          <section className="rv" aria-labelledby="fit-h">
            <h2 id="fit-h">{card.fit.title}</h2>
            <p className="why">{card.fit.line}</p>
          </section>
        </main>

        <footer>
          <span>{card.footer.place}</span>
          <nav aria-label={site.menu}>
            <Link className="hit" href="/">{card.footer.home}</Link>
            <a className="hit" href={emailHref}>{card.footer.email}</a>
          </nav>
        </footer>
      </div>
      <FirstTouch />
      <RevealObserver />
    </div>
  )
}
