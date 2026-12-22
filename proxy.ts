import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server"
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server"
import { isolatedRuntime, developmentPair } from "@/lib/auth/isolation"
import { demoFixtureEnabled } from "@/lib/demo/fixture-mode"

const isDemoRoute = createRouteMatcher(["/demo(.*)"])
const isDemoSignIn = createRouteMatcher(["/demo/sign-in"])
const isReceptionistRedirect = createRouteMatcher(["/dashboard/receptionist(.*)"])

const clerk = clerkMiddleware(async (auth, req) => {
  if (isReceptionistRedirect(req)) {
    return NextResponse.redirect(new URL("/demo", req.url))
  }

  if (isDemoRoute(req)) {
    if (isDemoSignIn(req)) return demoHeaders(NextResponse.next())
    const { userId } = await auth()
    if (!userId) {
      const loginUrl = new URL("/demo/sign-in", req.url)
      loginUrl.searchParams.set("redirect_url", `${req.nextUrl.pathname}${req.nextUrl.search}`)
      return NextResponse.redirect(loginUrl)
    }
    return demoHeaders(NextResponse.next())
  }
})

export default function proxy(request: NextRequest, event: NextFetchEvent) {
  // Fixture mode is local screenshots only. Clerk has no keys there, and waiting on it hangs the dev server.
  if (demoFixtureEnabled()) return demoHeaders(NextResponse.next())
  if (isolatedRuntime()) {
    const path = request.nextUrl.pathname
    if (path === "/api/customer/retell") return demoHeaders(NextResponse.next())
    if (/^\/api(?:\/|$)/.test(path)) {
      return demoHeaders(NextResponse.json({ error: "Live integrations are disabled in preview." }, { status: 503 }))
    }
    if (!developmentPair() && /^\/(id|auth|no-account|access-restricted|demo|dashboard|team)(?:\/|$)/.test(path)) {
      return demoHeaders(new NextResponse("Mountline ID needs development credentials for this preview.", { status: 503 }))
    }
    if (!developmentPair()) return demoHeaders(NextResponse.next())
  }
  return clerk(request, event)
}

function demoHeaders(response: NextResponse) {
  response.headers.set("Cache-Control", "private, no-store")
  response.headers.set("X-Robots-Tag", "noindex, nofollow")
  return response
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
}
