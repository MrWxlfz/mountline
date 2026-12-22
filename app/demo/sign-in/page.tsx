import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { IdentityFrame } from "@/components/mountline/identity-frame"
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
    <IdentityFrame>
      <h1>Mountline Console</h1>
      <p className="sub">Sign in with your Mountline team account.</p>
      {Clerk ? <Clerk redirectTo={next} /> : <FixtureSignIn />}
    </IdentityFrame>
  )
}

function FixtureSignIn() {
  return (
    <form className="fixtureEntry" action="/demo" method="get">
      <label>
        Email
        <input className="fixtureEmail" type="email" autoComplete="username" aria-label="Email" />
      </label>
      <button className="btn" type="submit">Continue</button>
    </form>
  )
}
