import type { Metadata } from "next"
import { site } from "@/content/site"
import { SiteFooter, SiteNav } from "@/components/system/nav"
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

export function PublicPage({ children, fresh = false }: {
  children: React.ReactNode
  fresh?: boolean
  home?: boolean
  example?: boolean
}) {
  return (
    <div className="ml-system">
      <a className="skip" href="#content">{site.skip}</a>
      <SiteNav />
      <main id="content" tabIndex={-1} className={fresh ? undefined : "ml-surface ml-site sf"}>{children}</main>
      <SiteFooter />
      <FirstTouch />
      {fresh ? null : <RevealObserver />}
      <PlaceholderWarning content={site} />
    </div>
  )
}
