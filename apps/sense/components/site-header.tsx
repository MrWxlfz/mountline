"use client"

import { useEffect, useState } from "react"

const links = [
  { href: "#demo", id: "demo", label: "Demo" },
  { href: "#how", id: "how", label: "How it works" },
  { href: "#privacy", id: "privacy", label: "Privacy" },
] as const

const sections = ["demo", "how", "design", "ecosystem", "privacy"] as const

export function SiteHeader() {
  const [current, setCurrent] = useState<string>("")

  useEffect(() => {
    const header = document.querySelector(".site-header")
    const main = document.getElementById("main")

    const update = () => {
      if (header instanceof HTMLElement) {
        const height = `${Math.round(header.getBoundingClientRect().height)}px`
        if (document.documentElement.style.getPropertyValue("--nav-h") !== height) {
          document.documentElement.style.setProperty("--nav-h", height)
        }
      }
      const line = (header?.getBoundingClientRect().height ?? 64) + 24
      let next = ""
      for (const id of sections) {
        const node = document.getElementById(id)
        if (!node) continue
        if (node.getBoundingClientRect().top <= line) next = id
      }
      setCurrent(next)
    }

    update()
    const frame = window.requestAnimationFrame(update)
    const observer = new ResizeObserver(update)
    if (header) observer.observe(header)
    if (main) observer.observe(main)
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    window.addEventListener("load", update)
    return () => {
      window.cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
      window.removeEventListener("load", update)
    }
  }, [])

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <a className="wordmark" href="#top" translate="no">
          <span className="wordmark__name">sense</span>
          <span className="wordmark__by">By Mountline</span>
        </a>
        <nav className="nav" aria-label="Primary">
          {links.map((link) => (
            <a key={link.id} href={link.href} aria-current={current === link.id ? "location" : undefined}>
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  )
}
