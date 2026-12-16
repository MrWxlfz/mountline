"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { exchangeOwnerInvite } from "@/app/o/actions"
import { MountlineMark } from "@/components/brand/wordmark"
import { Aurora } from "@/components/surface/aurora"

export function InviteLanding({ slug, token, shop }: { slug: string; token: string; shop: string | null }) {
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  function open() {
    setError(null)
    startTransition(async () => {
      const result = await exchangeOwnerInvite(slug, token)
      if (result && !result.ok) setError(result.error)
    })
  }

  return (
    <div className="own-pass">
      <Aurora />
      <section className="own-pass-in">
        <MountlineMark className="own-mark" />
        <h1>Welcome</h1>
        {shop ? <p className="own-shop">{shop}</p> : null}
        <p className="own-lead">{shop ? "Your receptionist is ready." : "This link isn't active."}</p>
        {shop ? (
          <button type="button" disabled={pending} onClick={open}>{pending ? "Opening…" : "Open my dashboard"}</button>
        ) : (
          <Link className="own-cta" href={`/o/${slug}`}>Use a code</Link>
        )}
        {error ? <p className="own-error">{error}</p> : null}
        {shop ? <Link className="own-alt" href={`/o/${slug}`}>Use a code instead</Link> : null}
      </section>
    </div>
  )
}
