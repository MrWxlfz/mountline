import type { Metadata, Viewport } from "next"
import { surfaceMono, surfaceSans } from "@/lib/surface/fonts"
import "@/components/surface/surface.css"
import "../../o/owner.css"
import "@/styles/tokens.css"
import "@/styles/base.css"
import "@/styles/liquid.css"
import "@/components/system/system.css"
import "@/components/mountline/base.css"
import "@/components/mountline/owner.css"
import "@/components/mountline/application.css"
import "@/components/owner/product.css"
import "@/components/mountline/app-surface.css"

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
  viewportFit: "cover",
  width: "device-width",
  initialScale: 1,
}

export const metadata: Metadata = {
  title: "Mountline",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
}
export const dynamic = "force-dynamic"
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`own-root ml-system ${surfaceSans.className} ${surfaceSans.variable} ${surfaceMono.variable}`}>
      {children}
    </div>
  )
}
