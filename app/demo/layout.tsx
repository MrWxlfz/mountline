import type { Metadata } from "next"
import { Geist_Mono } from "next/font/google"
import { figtree } from "@/app/fonts/fonts"
import { ClerkBoundary } from "@/components/auth/clerk-boundary"
import { demoFixtureEnabled } from "@/lib/demo/fixture-mode"
import "./demo.css"

const demoMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-demo-mono",
  display: "swap",
  preload: true,
})

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Demo portal",
  robots: { index: false, follow: false },
}

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  const body = <div className={`${figtree.variable} ${demoMono.variable} dp`}>{children}</div>
  if (demoFixtureEnabled()) return body
  return <ClerkBoundary>{body}</ClerkBoundary>
}
