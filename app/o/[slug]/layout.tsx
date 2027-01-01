import type { Metadata, Viewport } from "next"
import { ownerShortName } from "@/lib/demo/invite"
import { isOwnerSlug } from "@/lib/demo/owner-access"
import { getProfileBySlug } from "@/lib/demo/store"
import { surfaceMono, surfaceSans } from "@/lib/surface/fonts"
import "@/components/surface/surface.css"
import "../owner.css"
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
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#ffffff" }, { media: "(prefers-color-scheme: dark)", color: "#000000" }],
  viewportFit: "cover",
  width: "device-width",
  initialScale: 1,
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const profile = isOwnerSlug(slug) ? await getProfileBySlug(slug) : null
  const name = profile && profile.ok ? profile.data.profile.businessName : "Sam"
  const short = ownerShortName(name)
  return {
    title: name,
    manifest: `/o/${slug}/manifest.webmanifest`,
    robots: { index: false, follow: false },
    other: { "apple-mobile-web-app-capable": "yes" },
    appleWebApp: {
      capable: true,
      title: short,
      statusBarStyle: "black-translucent",
      startupImage: ownerLaunchImages(slug),
    },
    icons: { apple: `/o/${slug}/icon` },
  }
}

function ownerLaunchImages(slug: string) {
  return [
    ["1170", "2532", "(device-width: 390px) and (device-height: 844px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)"],
    ["1284", "2778", "(device-width: 428px) and (device-height: 926px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)"],
    ["1290", "2796", "(device-width: 430px) and (device-height: 932px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)"],
    ["1125", "2436", "(device-width: 375px) and (device-height: 812px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)"],
    ["828", "1792", "(device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)"],
    ["750", "1334", "(device-width: 375px) and (device-height: 667px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)"],
  ].map(([w, h, media]) => ({ url: `/o/${slug}/splash?w=${w}&h=${h}`, media }))
}

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`own-root ml-system ${surfaceSans.className} ${surfaceSans.variable} ${surfaceMono.variable}`}>
      <script
        dangerouslySetInnerHTML={{
          __html: "window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__mlInstall=e;window.dispatchEvent(new Event('ml-install'))})",
        }}
      />
      {children}
    </div>
  )
}
