import type { Metadata } from "next"
import { site } from "@/content/site"
import { Announce } from "./home/announce"
import { Nav } from "./nav"
import { Footer } from "./footer"
import { RevealObserver } from "./reveal-observer"
import { PlaceholderWarning } from "./placeholder-warning"
import { FirstTouch } from "./first-touch"

export function pageMetadata(path: string, headline: string, description: string): Metadata {
  const title = `${headline} | ${site.name}`
  const images = ["/opengraph-image"]
  return {
    title: { absolute: title }, description, alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: site.name, type: "website", images },
    twitter: { title, description, card: "summary_large_image", images },
  }
}

export function PublicPage({ children, home = false, example = false }: {
  children: React.ReactNode
  home?: boolean
  example?: boolean
}) {
  return (
    <div className="mk-home">
      <a href="#main-content" className="mk-skip">{site.skip}</a>
      {home && <Announce />}
      <Nav />
      <main className="wrap" id="main-content" tabIndex={-1}>{children}</main>
      <Footer example={example} />
      <FirstTouch />
      <RevealObserver />
      <PlaceholderWarning content={site} />
    </div>
  )
}
