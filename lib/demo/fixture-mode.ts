/**
 * Local screenshots, including `next start`.
 * Impossible on Vercel: any Vercel deploy sets VERCEL, and production also sets VERCEL_ENV.
 */
export function demoFixtureEnabled() {
  if (process.env.VERCEL_ENV === "production" || process.env.VERCEL_ENV === "preview") return false
  if (process.env.VERCEL) return false
  return process.env.DEMO_PORTAL_FIXTURE === "1"
}
