import type { Metadata, Viewport } from "next"
import { isOwnerSlug } from "@/lib/demo/owner-access"
import { getProfileBySlug } from "@/lib/demo/store"
import "../owner.css"

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F2F2F7" },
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
  return <div className="own-root">{children}</div>
}
