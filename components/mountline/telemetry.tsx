"use client"

import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
import { usePathname } from "next/navigation"

const marketing = new Set(["/", "/luke", "/contact", "/privacy", "/websites", "/google-business-profile", "/work", "/receptionist"])

// Recheck each event in case a client navigation left an analytics script mounted.
function publicVisit<T extends { url: string }>(event: T) {
  const { origin, pathname } = new URL(event.url, window.location.origin)
  return marketing.has(pathname) ? { ...event, url: origin + pathname } : null
}

export function PublicTelemetry() {
  const path = usePathname()
  if (!marketing.has(path)) return null
  return <><Analytics beforeSend={publicVisit} /><SpeedInsights beforeSend={publicVisit} /></>
}
