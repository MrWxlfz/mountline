import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { Wordmark } from "@/components/brand/wordmark"
import { LiquidBackdrop } from "@/components/sign-in/liquid"
import { demoFixtureEnabled } from "@/lib/demo/fixture-mode"

function safeDemoPath(value: string | undefined) {
  if (!value || !value.startsWith("/demo") || value.startsWith("//") || value.includes("\\") || value.startsWith("/demo/sign-in")) {
    return "/demo"
  }
  return value
}

export default async function DemoSignInPage({ searchParams }: { searchParams: Promise<{ redirect_url?: string }> }) {
  const query = await searchParams
  const next = safeDemoPath(query.redirect_url)
  if (!demoFixtureEnabled()) {
    const { userId } = await auth()
    if (userId) redirect(next)
  }
  const Clerk = demoFixtureEnabled() ? null : (await import("@/components/demo/portal-sign-in")).PortalSignIn
  return (
    <div className="liquid-page">
      <LiquidBackdrop />
      <section className="liquid-card">
        <Wordmark size={18} />
        <h1>Demo portal</h1>
        <p>Sign in with your Mountline account.</p>
        {Clerk ? <Clerk redirectTo={next} /> : <FixtureSignIn />}
      </section>
    </div>
  )
}

function FixtureSignIn() {
  return (
    <form className="liquid-form" action="/demo" method="get">
      <label>
        Email
        <input className="liquid-email" type="email" name="email" autoComplete="username" aria-label="Email" />
      </label>
      <button type="submit">Continue</button>
    </form>
  )
}
