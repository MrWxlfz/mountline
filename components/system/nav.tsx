"use client"

import Link from "next/link"
import { useState } from "react"
import { Wordmark } from "@/components/brand/wordmark"
import { mailtoHref, site } from "@/content/site"
import * as Dialog from "@radix-ui/react-dialog"
import { Button } from "./button"
import { Icon } from "./icons"

const links = [
  { href: "/receptionist", label: "Sam" },
  { href: "/websites", label: "Websites" },
  { href: "/#about", label: "About" },
] as const

export function SiteNav() {
  const [open, setOpen] = useState(false)
  return (
    <header className="site-nav">
      <div className="site-nav-in">
        <Link href="/" aria-label={site.home}><Wordmark /></Link>
        <nav className="site-links" aria-label="Sections">
          {links.map((link) => <Link key={link.href} href={link.href} className="t-label">{link.label}</Link>)}
        </nav>
        <Button href="/contact" variant="secondary" size="md">Contact</Button>
        <button className="btn menu-btn" type="button" data-variant="secondary" aria-expanded={open} onClick={() => setOpen(true)}>Menu</button>
      </div>
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Content className="site-sheet" aria-describedby={undefined}>
            <Dialog.Title className="sr">Menu</Dialog.Title>
            <button className="btn" type="button" data-variant="ghost" onClick={() => setOpen(false)}>Close</button>
            {links.map((link) => <Link key={link.href} href={link.href} className="t-title-3" onClick={() => setOpen(false)}>{link.label}</Link>)}
            <Link href="/contact" className="t-title-3" onClick={() => setOpen(false)}>Contact</Link>
            <a className="t-body" href={site.sam.tel}>{site.sam.number}</a>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </header>
  )
}

export function SiteFooter() {
  const year = new Date().getFullYear()
  return (
    <footer className="site-foot">
      <div className="container">
        <div className="site-foot-row">
          <Link href="/" aria-label={site.home}><Wordmark /></Link>
          <p className="t-callout tone-secondary">{site.footer.blurb}</p>
        </div>
        <nav className="site-foot-links" aria-label="Footer">
          <Link href="/receptionist">Sam</Link>
          <Link href="/websites">Websites</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/privacy">Privacy</Link>
          <a href={mailtoHref}>{site.contact.email}</a>
          <span className="t-callout tone-secondary">© {year} Mountline</span>
        </nav>
      </div>
    </footer>
  )
}

export function TabBar({ items }: { items: { href: string; label: string; icon: "house" | "phone" | "receptionist" | "settings"; badge?: number; on: boolean }[] }) {
  return (
    <nav className="tabbar" aria-label="Sections">
      {items.map((item) => (
        <Link key={item.href} href={item.href} className="tab-item" data-on={item.on} aria-current={item.on ? "page" : undefined}>
          <ItemIcon name={item.icon} />
          {item.badge ? <span className="badge">{item.badge}</span> : null}
          <span className="t-tab">{item.label}</span>
        </Link>
      ))}
    </nav>
  )
}

function ItemIcon({ name }: { name: "house" | "phone" | "receptionist" | "settings" }) {
  return <Icon name={name} size="lg" />
}

export function Sidebar({
  shop,
  meta,
  items,
}: {
  shop: string
  meta?: string
  items: { href: string; label: string; icon: "house" | "phone" | "receptionist" | "settings"; badge?: number; on: boolean }[]
}) {
  return (
    <aside className="sidebar">
      <div className="side-shop">
        <p className="t-headline">{shop}</p>
        {meta ? <p className="t-footnote tone-secondary">{meta}</p> : null}
      </div>
      <nav aria-label="Sections">
        {items.map((item) => (
          <Link key={item.href} href={item.href} className="side-item t-label" data-on={item.on} aria-current={item.on ? "page" : undefined}>
            <ItemIcon name={item.icon} />
            <span>{item.label}</span>
            {item.badge ? <span className="nums">{item.badge}</span> : null}
          </Link>
        ))}
      </nav>
    </aside>
  )
}
