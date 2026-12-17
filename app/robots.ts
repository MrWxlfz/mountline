import type { MetadataRoute } from "next"
import { site } from "@/content/site"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/o/", "/sample/", "/directions/", "/inquiry/", "/id", "/dashboard", "/portal", "/demo", "/api", "/auth", "/team/receptionist"] },
    sitemap: `${site.url}/sitemap.xml`,
  }
}
