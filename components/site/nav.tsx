"use client"

import Link from "next/link"
import { useState } from "react"
import { Wordmark } from "@/components/brand/wordmark"
import { site } from "@/content/site"

export function Nav({ home = false }: { home?: boolean }) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <header className="nav" onKeyDown={(event) => { if (event.key === "Escape") close() }}>
      <div className="wrap nav-in">
        <Link className="logo hit" href="/" aria-label={site.home} onClick={close}><Wordmark /></Link>
        <button
          className="nav-menu hit"
          type="button"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((value) => !value)}
        >
          <span className={open ? "burger open" : "burger"} aria-hidden="true" />
          <span className="sr-only">{open ? site.story.menuClose : site.story.menuOpen}</span>
        </button>
        <nav id="site-menu" className={open ? "nav-links open" : "nav-links"} aria-label={site.menu} onKeyDown={(event) => { if (event.key === "Escape") close() }}>
          {site.nav.map((link) => <a key={link.href} href={link.href} onClick={close}>{link.label}</a>)}
        </nav>
        <a className="btn btn-sam nav-call hit" href={site.sam.tel} aria-describedby={home ? "sam-note" : undefined}><i className="pulse" aria-hidden="true" />{site.sam.hear}</a>
      </div>
    </header>
  )
}
