"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { signOutOwner } from "@/app/o/actions"
import { InstallPrompt, ShareMark } from "@/components/owner/install"
import { OwnerSection } from "@/components/owner/section"
import type { HoursRow } from "@/lib/demo/hours"

export function AccountPanel({
  slug,
  shop,
  city,
  hours,
  daysLeft,
  minutes,
}: {
  slug: string
  shop: string
  city: string
  hours: HoursRow[]
  daysLeft: number
  minutes: number
}) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const share = Math.max(0, Math.min(100, (minutes / 60) * 100))

  function signOut() {
    startTransition(async () => {
      await signOutOwner(slug)
      router.refresh()
    })
  }

  return (
    <>
      <p className="own-kicker">Account</p>
      <h1>{shop}</h1>
      {city ? <p className="own-muted">{city}</p> : null}
      <p className="own-muted">Demo</p>

      <OwnerSection title="Hours">
        <ul className="own-hours">
          {hours.map((row) => (
            <li key={row.label}>
              <span>{row.label}</span>
              <span className="own-muted">{row.value}</span>
            </li>
          ))}
        </ul>
      </OwnerSection>

      <OwnerSection title="This demo">
        <p className="own-trial">{daysLeft} of 7 days · {minutes} of 60 min</p>
        <div className="own-bar" role="img" aria-label={`${minutes} of 60 minutes used`}>
          <i style={{ width: `${share}%` }} />
        </div>
      </OwnerSection>

      <OwnerSection title="Add to Home Screen">
        <p>In Safari, tap <ShareMark /> Share, then Add to Home Screen. It opens like an app.</p>
        <InstallPrompt />
      </OwnerSection>

      <button type="button" className="own-save" disabled={pending} onClick={signOut}>{pending ? "Signing out…" : "Sign out"}</button>
    </>
  )
}
