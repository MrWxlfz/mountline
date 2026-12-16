import Link from "next/link"
import { Wordmark } from "@/components/brand/wordmark"
import { mailtoHref, site } from "@/content/site"

export function Footer({ example }: { example: boolean }) {
  const { footer } = site
  return (
    <footer className="sf-foot">
      <div className="sf-wrap">
        <div className="sf-foot-line">
          <Link className="logo sf-hit" href="/" aria-label={site.home}><Wordmark /></Link>
          <a className="sf-hit" href="/contact">{footer.contactTitle}</a>
          <a className="sf-hit" href="/privacy">{footer.privacy}</a>
          <a className="sf-hit" href={footer.loginHref}>{footer.login}</a>
          <a className="sf-text sf-hit" href={mailtoHref}>{site.contact.email}</a>
        </div>
        <div className="sf-legal">
          <span>© {new Date().getFullYear()} {site.name}</span>
          {example && <span>{site.example.disclaimer}</span>}
          <span>{footer.area}</span>
        </div>
      </div>
    </footer>
  )
}
