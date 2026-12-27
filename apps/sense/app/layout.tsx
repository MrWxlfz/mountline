import type { Metadata, Viewport } from "next"
import { Geist_Mono, Schibsted_Grotesk } from "next/font/google"
import "./globals.css"

const sans = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
})

const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL("http://localhost:3010"),
  title: "sense — Give anything intelligence",
  description:
    "A concept for a miniature reusable physical AI sensor by Mountline Labs. Attach it, teach it, and let it recognize movement. Not a shipping product.",
  applicationName: "sense",
  openGraph: {
    title: "sense — Give anything intelligence",
    description:
      "Experimental concept from Mountline Labs. Stick it. Teach it. Forget it.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "sense — Give anything intelligence",
    description: "Experimental physical AI concept by Mountline Labs.",
  },
}

export const viewport: Viewport = {
  themeColor: "#f3efe6",
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  )
}
