import type { Metadata } from "next"
import { Geist_Mono } from "next/font/google"
import { ClerkBoundary } from "@/components/auth/clerk-boundary"
import { demoFixtureEnabled } from "@/lib/demo/fixture-mode"
import "@/styles/tokens.css"
import "@/components/mountline/application.css"
import "./demo.css"
import "./console.css"
import "@/components/mountline/app-surface.css"

const demoMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-demo-mono",
  display: "swap",
  preload: true,
})

export const viewport = { viewportFit: "cover", width: "device-width", initialScale: 1 }

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Mountline Console",
  robots: { index: false, follow: false },
}

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  const body = <div className={`${demoMono.variable} dp`}>{children}</div>
  if (demoFixtureEnabled()) return body
  return <ClerkBoundary>{body}</ClerkBoundary>
}
