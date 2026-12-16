"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { exchangeOwnerInvite } from "@/app/o/actions"
import { Mark } from "@/components/brand/wordmark"
import { appCopy } from "@/content/app"
import { Liquid } from "@/components/system/liquid"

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
    <div className="auth">
      <Liquid variant="full" />
      <section className="auth-in">
        <Mark />
        <h1 className="t-title-1">{appCopy.inviteTitle}</h1>
        {shop ? <p className="t-callout tone-secondary">{shop}</p> : null}
        <p className="t-body tone-secondary">{shop ? appCopy.inviteLead : "This link isn't active."}</p>
        {shop ? (
          <button className="btn" data-variant="primary" data-size="lg" type="button" disabled={pending} onClick={open}>
            {pending ? "Opening…" : appCopy.inviteOpen}
          </button>
        ) : (
          <Link className="btn" data-variant="primary" data-size="lg" href={`/o/${slug}`}>{appCopy.inviteCode}</Link>
        )}
        {error ? <p className="t-footnote tone-danger" role="alert">{error}</p> : null}
        {shop ? <Link className="text-link" href={`/o/${slug}`}>{appCopy.inviteCode}</Link> : null}
      </section>
    </div>
  )
}
