import type { Viewport } from "next"
import { figtree, fraunces } from "@/app/fonts/fonts"
import "@/components/surface/surface.css"
import "./marketing.css"
import "@/components/surface/site.css"

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
  viewportFit: "cover",
}

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return <div className={`mk ${figtree.variable} ${fraunces.variable}`}>{children}</div>
}
