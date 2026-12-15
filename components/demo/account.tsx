"use client"

import Link from "next/link"
import { useUser } from "@clerk/nextjs"

export function DemoAccount({ mode }: { mode: "local" | "clerk" }) {
  if (mode === "local") {
    return (
      <Link href="/demo/settings" className="dp-avatar" aria-label="Settings">
        ML
      </Link>
    )
  }
  return <ClerkAccount />
}

function ClerkAccount() {
  const { user } = useUser()
  const name = user?.fullName || user?.primaryEmailAddress?.emailAddress || "Account"
  const letters = name
    .split(/[\s@]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "ML"
  return (
    <Link href="/demo/settings" className="dp-avatar" aria-label={name}>
      {letters}
    </Link>
  )
}
