"use client"

import Link from "next/link"
import { RefreshCcw, Unplug } from "lucide-react"
import { useAppearance } from "@/components/mountline/appearance"

export default function ConsoleError({ reset }: { reset: () => void }) {
  const { preference, dark } = useAppearance()
  return (
    <main className="mc direction uApp mc-interrupted" data-preference={preference} data-dark={dark} role="alert">
      <div className="mc-paper">
        <span className="mc-error-icon"><Unplug size={22} /></span>
        <h1>Couldn’t load this view</h1>
        <p>Check your connection and try again. If you just saved a change, refresh to confirm it before retrying.</p>
        <div className="dp-actions">
          <button className="dp-btn" onClick={reset}><RefreshCcw size={15}/>Try again</button>
          <Link href="/demo" className="dp-btn-line">Back to console</Link>
        </div>
      </div>
    </main>
  )
}
