import type { MetadataRoute } from "next"
import { site } from "@/content/site"

/** Public pages only. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, changeFrequency: "monthly", priority: 1 },
    { url: `${site.url}/receptionist`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${site.url}/websites` },
    { url: `${site.url}/google-business-profile` },
    { url: `${site.url}/work` },
    { url: `${site.url}/contact` },
    { url: `${site.url}/privacy` },
    { url: `${site.url}/luke`, changeFrequency: "monthly", priority: 0.6 },
  ]
}
