/** Local screenshots and `next dev` only. Never on Vercel, and never when NODE_ENV is production. */
export function demoFixtureEnabled() {
  return process.env.DEMO_PORTAL_FIXTURE === "1" && process.env.NODE_ENV !== "production" && !process.env.VERCEL
}
