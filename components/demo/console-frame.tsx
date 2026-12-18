"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useRef, useState } from "react"
import {
  AudioLines,
  Building2,
  ChevronRight,
  Headphones,
  Menu,
  PanelsTopLeft,
  PhoneIncoming,
  SlidersHorizontal,
  X,
} from "lucide-react"
import { SignOutButton } from "@clerk/nextjs"
import { Wordmark } from "@/components/brand/wordmark"
import { Appearance, useAppearance } from "@/components/mountline/appearance"
import { DemoAccount } from "./account"

export type FrameProps = {
  crumbs: { href?: string; label: string }[]
  children: React.ReactNode
  environment: "Local review" | "Staging" | "Internal"
}

const links = [
  ["/demo/businesses", "Businesses", Building2],
  ["/demo", "Sales demos", PanelsTopLeft],
  ["/demo/calls", "Call history", PhoneIncoming],
  ["/demo/requests", "Support requests", Headphones],
  ["/demo/receptionist", "Receptionist", AudioLines],
  ["/demo/settings", "Connections", SlidersHorizontal],
] as const

export function ConsoleFrame({ children, crumbs, environment }: FrameProps) {
  const { preference, dark } = useAppearance()
  const path = usePathname()
  const mode = environment === "Local review" ? "local" : "clerk"
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const active = links.find(([to]) => path === to || (to !== "/demo" && path.startsWith(to + "/")))?.[0] ?? "/demo"
  const navigation = (
    <div className="mc-nav">
      <Link href="/demo" className="mc-logo" aria-label="Mountline Console" onClick={() => dialog.current?.close()}>
        <Wordmark />
      </Link>
      <nav aria-label="Console">
        {links.map(([to, label, Icon], i) => (
          <div key={to}>
            {i === 0 && <p>Workspaces</p>}
            {i === 2 && <p>Activity</p>}
            {i === 4 && <p>Operations</p>}
            <Link href={to} onClick={() => dialog.current?.close()} aria-current={active === to ? "page" : undefined}>
              <Icon size={17} />
              {label}
            </Link>
          </div>
        ))}
      </nav>
      <div className="mc-user">
        <DemoAccount mode={mode} />
        <div>
          <strong>Administrator</strong>
          <small>{environment}</small>
        </div>
        {mode === "clerk" && (
          <SignOutButton redirectUrl="/id">
            <button className="mc-exit">Sign out</button>
          </SignOutButton>
        )}
      </div>
    </div>
  )
  return (
    <div className="mc direction uApp" data-preference={preference} data-dark={dark}>
      <a href="#console-main" className="mc-skip">
        Skip to content
      </a>
      <aside className="mc-rail">{navigation}</aside>
      <dialog ref={dialog} className="mc-drawer" aria-label="Console navigation" onClose={() => setOpen(false)}>
        <button className="mc-menu" aria-label="Close navigation" onClick={() => dialog.current?.close()}>
          <X size={19} />
        </button>
        {navigation}
      </dialog>
      <div className="mc-body">
        <header className="mc-top">
          <button
            className="mc-menu"
            aria-label="Open navigation"
            aria-expanded={open}
            onClick={() => {
              setOpen(true)
              dialog.current?.showModal()
            }}
          >
            <Menu size={20} />
          </button>
          <nav aria-label="Breadcrumb">
            <Link href="/demo">Console</Link>
            {crumbs.map(({ label, href }, index) => (
              <span key={index}>
                <ChevronRight size={14} />
                {href ? <Link href={href}>{label}</Link> : <strong aria-current="page">{label}</strong>}
              </span>
            ))}
          </nav>
          <Appearance />
        </header>
        <main id="console-main" className="dp-frame dp-main">
          {children}
        </main>
      </div>
    </div>
  )
}
