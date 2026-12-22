"use client"

import { useEffect, useState } from "react"
import { useClerk } from "@clerk/nextjs"

// Applies to the existing team and demo Clerk forms only. Owner access is independent.
export function ConnectionStatus() {
  const { loaded } = useClerk()
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    if (loaded) return
    const timer = window.setTimeout(() => setSlow(true), 10000)
    return () => window.clearTimeout(timer)
  }, [loaded])
  if (loaded) return null
  return slow ? (
    <div role="alert">
      Sign-in couldn’t connect. Check your connection and try again.
      <button className="btn light" type="button" onClick={() => window.location.reload()}>Reload sign-in</button>
    </div>
  ) : <div className="loading" role="status"><span className="spin" aria-hidden="true" />Connecting to Clerk…</div>
}
