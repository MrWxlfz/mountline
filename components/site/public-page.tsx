import type { Metadata } from "next"
import { site } from "@/content/site"
import { Nav } from "./nav"
import { Footer } from "./footer"
import { RevealObserver } from "./reveal-observer"
import { PlaceholderWarning } from "./placeholder-warning"
import { FirstTouch } from "./first-touch"

export function pageMetadata(path: string, headline: string, description: string): Metadata {
  const title = `${headline} | ${site.name}`
  const homeImage = path === "/" ? { images: ["/opengraph-image"] } : {}
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: site.name, type: "website", ...homeImage },
    twitter: { title, description, card: "summary_large_image", ...homeImage },
  }
}

export function PublicPage({ children, home = false, example = false }: {
  children: React.ReactNode
  home?: boolean
  example?: boolean
}) {
  return (
    <div className="ml-surface ml-site sf">
      <a href="#main-content" className="sf-skip">{site.skip}</a>
      <Nav home={home} />
      <main id="main-content" tabIndex={-1}>{children}</main>
      <Footer example={example} />
      <FirstTouch />
      <RevealObserver />
      <PlaceholderWarning content={site} />
    </div>
  )
}
