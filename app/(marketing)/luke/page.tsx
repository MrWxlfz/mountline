import { FirstTouch } from "@/components/site/first-touch"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { Aurora } from "@/components/surface/aurora"
import { Wordmark } from "@/components/brand/wordmark"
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

/** Luke's card. Phone first: photo, name, and the same four actions. */
export default function LukePage() {
  const { card, contact, person, sam } = site
  const emailHref = `mailto:${contact.email}`

  return (
    <div className="ml-surface ml-site sf sf-luke">
      <a href="#main-content" className="sf-skip">{site.skip}</a>
      <main id="main-content" tabIndex={-1}>
      <div className="sf-luke-hero">
        <Aurora />
        <div className="sf-wrap">
          <header className="sf-luke-top">
            <Link className="logo sf-hit" href="/" aria-label={site.home}>
              <Wordmark size={18} mark={{ width: 21, height: 17 }} gap={8} />
            </Link>
            <Link className="sf-hit" href="/">{card.homeLink}</Link>
          </header>
          <RebrandNotice delay={600} />
            <article>
              <Image
                className="sf-photo"
                src={person.photo}
                alt={person.photoAlt}
                width={512}
                height={512}
                priority
              />
              <h1>{person.name}</h1>
              <p className="sf-role">{card.role}</p>
              <p className="sf-place">{card.place}</p>
              <p className="sf-lead">{card.line}</p>
              <p className="sf-copy">{card.scanTitle}</p>
              <div className="sf-actions">
                <a className="sf-btn sf-btn-block sf-hit" href={sam.tel} aria-describedby="sam-note">{card.actions.call}</a>
              </div>
              <p className="sf-note" id="sam-note">{sam.note}</p>
              <div className="sf-stack">
                <a className="sf-hit" href={emailHref}>
                  <b>{card.actions.email}</b>
                  <span>{contact.email}</span>
                </a>
                <Link className="sf-hit" href="/">
                  <b>{card.actions.site}</b>
                  <span>{card.homeLink}</span>
                </Link>
                <a className="sf-hit" href="/luke-nordin.vcf" download="Luke-Nordin.vcf">
                  <b>{card.actions.save}</b>
                  <span>{card.actions.saveDetail}</span>
                </a>
              </div>
              <p className="sf-fine">{contact.note}</p>
            </article>
        </div>
      </div>

      <section className="rv" aria-labelledby="svcs-h">
        <h2 id="svcs-h">{card.services.title}</h2>
        <div className="sf-stack">
          {card.services.items.map((svc) => (
            <div key={svc.key}>
              <b>{svc.title}{svc.soon ? <span> · {svc.soon}</span> : null}</b>
              <p>{svc.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rv" aria-labelledby="why-h">
        <h2 id="why-h">{card.why.title}</h2>
        <p className="sf-copy">{card.why.body}</p>
      </section>

      <section className="rv" aria-labelledby="demos-h">
        <h2 id="demos-h">{card.demos.title}</h2>
        <div className="sf-stack">
          {card.demos.items.map((demo) => (
            <a key={demo.href} href={demo.href} target="_blank" rel="noreferrer">
              <b>{demo.title}</b>
              <span>{demo.unpublished ? card.demos.unpublished : `${card.demos.kind} · ${card.demos.open}`}</span>
            </a>
          ))}
        </div>
        <p className="sf-fine">{card.demos.note}</p>
      </section>

      <section className="rv" aria-labelledby="fit-h">
        <h2 id="fit-h">{card.fit.title}</h2>
        <p className="sf-copy">{card.fit.line}</p>
      </section>
      </main>

      <footer>
        <span>{card.footer.place}</span>
        <nav aria-label={site.menu}>
          <Link className="sf-hit" href="/">{card.footer.home}</Link>
          <a className="sf-hit" href={emailHref}>{card.footer.email}</a>
        </nav>
      </footer>
      <FirstTouch />
      <RevealObserver />
    </div>
  )
}
