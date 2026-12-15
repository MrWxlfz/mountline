"use client"

import { useState, useTransition } from "react"
import { revokeOwnerLink, shareOwnerLink } from "@/app/demo/actions"
import { ownerAccessLabel, ownerInviteMessage } from "@/lib/demo/invite"

export function OwnerShare({
  id,
  shop,
  slug,
  ownerAccess,
  nowIso,
}: {
  id: string
  shop: string
  slug: string | null
  ownerAccess: { expiresAt: string; revokedAt: string | null } | null
  nowIso: string
}) {
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [access, setAccess] = useState(ownerAccess)
  const [issued, setIssued] = useState<{ code: string; slug: string; expiresAt: string } | null>(null)
  const parsedNow = Date.parse(nowIso)
  const now = Number.isFinite(parsedNow) ? parsedNow : 0
  const label = ownerAccessLabel(issued ? { expiresAt: issued.expiresAt, revokedAt: null } : access, now)
  const message = issued ? ownerInviteMessage({ shop, slug: issued.slug, code: issued.code, expiresAt: issued.expiresAt }) : ""

  function issue() {
    setError(null)
    setCopied(false)
    startTransition(async () => {
      const result = await shareOwnerLink(id)
      if (!result.ok) {
        setError(result.error)
        return
      }
      setIssued({ code: result.code, slug: result.path.replace(/^\/o\//, ""), expiresAt: result.expiresAt })
      setAccess({ expiresAt: result.expiresAt, revokedAt: null })
    })
  }

  function revoke() {
    setError(null)
    startTransition(async () => {
      const result = await revokeOwnerLink(id)
      if (!result.ok) {
        setError(result.error)
        return
      }
      setIssued(null)
      setAccess((current) => current ? { ...current, revokedAt: new Date().toISOString() } : current)
    })
  }

  async function share() {
    if (!message) return
    setCopied(false)
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: shop, text: message })
        return
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return
      }
    }
    await copy()
  }

  async function copy() {
    if (!message) return
    try {
      await navigator.clipboard.writeText(message)
      setCopied(true)
    } catch {
      setError("Couldn't copy that. Select the code and send it yourself.")
    }
  }

  const live = label.startsWith("Active")

  return (
    <section>
      <h2>Owner link</h2>
      <p className="dp-access">{label}</p>
      {issued ? (
        <>
          <p className="dp-code" translate="no">{issued.code}</p>
          <pre className="dp-invite">{message.replace(/(https:\/\/mountline\.dev)(\/o\/\S+)/, (_, host: string, path: string) => `${host}\u200b${path.replaceAll("-", "\u2011")}`)}</pre>
          <p>Shown once. Share it now.</p>
          <div className="dp-actions">
            <button type="button" className="dp-btn" disabled={pending} onClick={() => { void share() }}>Share invite</button>
            <button type="button" className="dp-btn-line" disabled={pending} onClick={() => { void copy() }}>{copied ? "Copied" : "Copy"}</button>
          </div>
        </>
      ) : (
        <p>{live && slug ? `mountline.dev/o/${slug}` : "A link and a 6-digit code, good for 7 days."}</p>
      )}
      <div className="dp-actions">
        <button type="button" className="dp-btn-line" disabled={pending} onClick={issue}>{live || issued ? "Rotate code" : "Issue code"}</button>
        {live || issued ? <button type="button" className="dp-btn-line" disabled={pending} onClick={revoke}>Revoke</button> : null}
      </div>
      {error ? <p className="dp-error">{error}</p> : null}
    </section>
  )
}
