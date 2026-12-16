"use client"

import Link from "next/link"
import { useState } from "react"
import { Wordmark } from "@/components/brand/wordmark"
import { site } from "@/content/site"

export function Nav({ home = false }: { home?: boolean }) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <header className="sf-nav" onKeyDown={(event) => { if (event.key === "Escape") close() }}>
      <div className="sf-nav-in">
        <Link className="logo sf-hit" href="/" aria-label={site.home} onClick={close}><Wordmark /></Link>
        <nav id="site-menu" className={open ? "sf-links open" : "sf-links"} aria-label={site.menu}>
          {site.nav.map((link) => <a key={link.href} href={link.href} onClick={close}>{link.label}</a>)}
        </nav>
        <a className="sf-btn sf-btn-small sf-call sf-hit" href={site.sam.tel} aria-describedby={home ? "sam-note" : undefined}>{site.sam.hear}</a>
        <button
          className="sf-menu sf-hit"
          type="button"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((value) => !value)}
        >
          <span className={open ? "sf-burger open" : "sf-burger"} aria-hidden="true" />
          <span className="sr-only">{open ? site.story.menuClose : site.story.menuOpen}</span>
        </button>
      </div>
    </header>
  )
}
