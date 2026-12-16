"use client"

import { useState } from "react"
import { usePathname } from "next/navigation"
import { appCopy } from "@/content/app"
import { Sidebar, TabBar } from "@/components/system/nav"
import type { OwnerView } from "@/lib/demo/owner-view"
import { onboardingKey, OwnerOnboarding } from "./onboarding"

export function OwnerFrame({ view, children }: { view: OwnerView; children: React.ReactNode }) {
  const path = usePathname()
  const [tour, setTour] = useState<boolean | null>(null)
  if (tour === null && typeof window !== "undefined") {
    let show = false
    try {
      show = localStorage.getItem(onboardingKey(view.slug)) !== "1"
    } catch {
      show = false
    }
    setTour(show)
  }
  const badge = view.callbacks.length
  const items = [
    { href: `/o/${view.slug}`, label: appCopy.tabs.overview, icon: "house" as const, on: path === `/o/${view.slug}` },
    { href: `/o/${view.slug}/calls`, label: appCopy.tabs.calls, icon: "phone" as const, on: path.includes("/calls"), badge: badge || undefined },
    { href: `/o/${view.slug}/receptionist`, label: appCopy.tabs.receptionist, icon: "receptionist" as const, on: path.includes("/receptionist") },
    { href: `/o/${view.slug}/settings`, label: appCopy.tabs.settings, icon: "settings" as const, on: path.includes("/settings") },
  ]
  const meta = view.daysLeft === 1 ? "Demo · 1 day left" : `Demo · ${view.daysLeft} days left`
  return (
    <div className="app-shell">
      <Sidebar shop={view.shop} meta={meta} items={items} />
      <div className="app-main">
        <div className="app-column">{children}</div>
      </div>
      <TabBar items={items} />
      {tour ? <OwnerOnboarding slug={view.slug} owner={view.owner} shop={view.shop} onDone={() => setTour(false)} /> : null}
    </div>
  )
}
