import Link from "next/link"
import { Wordmark } from "@/components/brand/wordmark"
import { mailtoHref, site } from "@/content/site"

export function Footer({ example }: { example: boolean }) {
  const { footer } = site
  return (
    <footer className="site-foot">
      <div className="wrap">
        <div className="foot-line">
          <Link className="logo hit" href="/" aria-label={site.home}><Wordmark /></Link>
          <a className="hit" href="/contact">{footer.contactTitle}</a>
          <a className="hit" href="/privacy">{footer.privacy}</a>
          <a className="hit" href={footer.loginHref}>{footer.login}</a>
          <a className="text-link hit" href={mailtoHref}>{site.contact.email}</a>
        </div>
        <div className="legal">
          <span>© {new Date().getFullYear()} {site.name}</span>
          {example && <span>{site.example.disclaimer}</span>}
          <span>{footer.area}</span>
        </div>
      </div>
    </footer>
  )
}
