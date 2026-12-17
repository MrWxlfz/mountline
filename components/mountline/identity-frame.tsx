"use client"

import type { ReactNode } from "react"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { Mark, Wordmark } from "@/components/brand/wordmark"
import { Aurora } from "@/components/surface/aurora"
import { Appearance, useAppearance } from "./appearance"
import "./base.css"
import "./application.css"
import "./identity.css"
import "./credentials.css"

export function IdentityFrame({ children }: { children: ReactNode }) {
  const { dark, preference } = useAppearance()
  return <div className="direction unified uApp uIdentity liveIdentity" data-preference={preference} data-dark={dark}>
    <Aurora />
    <header>
      <Link className="brandLink" aria-label="Mountline home" href="/"><Wordmark /></Link>
      <Appearance />
    </header>
    <main>
      <section className="signCard">
        <div className="idTile"><Mark /></div>
        {children}
      </section>
    </main>
    <footer>
      <Link href="/"><ArrowLeft size={15} />Back to Mountline</Link>
      <nav aria-label="Help"><a href="mailto:hello@mountline.dev?subject=Mountline%20ID%20support">Support</a><a href="/privacy">Privacy</a></nav>
    </footer>
  </div>
}
