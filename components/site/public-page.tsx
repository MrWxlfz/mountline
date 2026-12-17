import type { Metadata } from "next"
import { site } from "@/content/site"
export { BrandPage as PublicPage } from "@/components/mountline/marketing"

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
