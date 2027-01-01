import { ClerkBoundary } from "@/components/auth/clerk-boundary"
import { fraunces } from "@/app/fonts/fonts"
import "@/components/surface/surface.css"
import "../../marketing.css"
import "@/components/surface/site.css"
import "@/components/mountline/app-surface.css"

export const viewport = { colorScheme: "light dark", themeColor: [{ media: "(prefers-color-scheme: light)", color: "#ffffff" }, { media: "(prefers-color-scheme: dark)", color: "#000000" }] }


/**
 * /team/receptionist is team-only, and its buttons are server actions. Clerk's browser script has to run
 * here to keep the short-lived session cookie fresh; without it, actions start failing as "signed out"
 * about a minute after the page loads, even though page loads still work.
 */
export default function ReceptionistLayout({ children }: { children: React.ReactNode }) {
  return <ClerkBoundary><div className={`mk ${fraunces.variable}`}>{children}</div></ClerkBoundary>
}
