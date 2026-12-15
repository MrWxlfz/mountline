import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { isOwnerSlug } from "@/lib/demo/owner-access"
import { getProfileBySlug } from "@/lib/demo/store"
import "../owner.css"

const ownerSans = Geist({
  subsets: ["latin"],
  display: "swap",
  variable: "--own-sans",
})

const ownerMono = Geist_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--own-mono",
})

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
  viewportFit: "cover",
  width: "device-width",
  initialScale: 1,
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const profile = isOwnerSlug(slug) ? await getProfileBySlug(slug) : null
  const name = profile && profile.ok ? profile.data.profile.businessName : "Sam"
  const short = name.length <= 12 ? name : `${name.slice(0, 11).trimEnd()}…`
  return {
    title: name,
    manifest: `/o/${slug}/manifest.webmanifest`,
    robots: { index: false, follow: false },
    appleWebApp: { capable: true, title: short, statusBarStyle: "black-translucent" },
    icons: { apple: `/o/${slug}/icon` },
  }
}

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  return <div className={`own-root ${ownerSans.className} ${ownerSans.variable} ${ownerMono.variable}`}>{children}</div>
}
