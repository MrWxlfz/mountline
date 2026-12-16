import type { Viewport } from "next"
import { ClerkBoundary } from "@/components/auth/clerk-boundary"
import "@/app/(marketing)/marketing.css"
import "@/components/surface/surface.css"
import "@/components/surface/site.css"

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
  viewportFit: "cover",
}

/** Mountline ID uses the same surface as the public site and the owner sign-in. */
export default function MountlineIdLayout({ children }: { children: React.ReactNode }) {
  return <ClerkBoundary>{children}</ClerkBoundary>
}
