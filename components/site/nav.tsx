import Link from "next/link"
import { Wordmark } from "@/components/brand/wordmark"
import { PhoneCallIcon } from "@/components/site/icons"
import { site } from "@/content/site"

export function Nav() {
  return (
    <header className="nav">
      <div className="wrap nav-in">
        <Link className="logo hit" href="/" aria-label={site.home}><Wordmark /></Link>
        <nav className="nav-links" aria-label={site.menu}>
          {site.nav.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}
        </nav>
        <a className="btn nav-call hit" href={site.sam.tel}><PhoneCallIcon />{site.sam.hear}</a>
      </div>
    </header>
  )
}
