"use client"

import { Confirm } from "./confirm"
import { useState, useTransition } from "react"
import { revokeOwnerLink, shareOwnerLink } from "@/app/demo/actions"
import { ownerAccessLabel } from "@/lib/demo/invite"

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
  ownerAccess: { expiresAt: string; revokedAt: string | null; hasInvite?: boolean } | null
  nowIso: string
}) {
  const [confirm, ask] = useState<"Rotate"|"Revoke"|null>(null)
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState<"link" | "code" | null>(null)
  const [access, setAccess] = useState(ownerAccess)
  const [issued, setIssued] = useState<{ code: string; link: string; expiresAt: string } | null>(null)
  const parsedNow = Date.parse(nowIso)
  const now = Number.isFinite(parsedNow) ? parsedNow : 0
  const label = ownerAccessLabel(issued ? { expiresAt: issued.expiresAt, revokedAt: null } : access, now)
  const link = issued?.link
  const live = label.startsWith("Active")

  function issue() {
    setError(null)
    setCopied(null)
    startTransition(async () => {
      const result = await shareOwnerLink(id)
      if (!result.ok) {
        setError(result.error)
        return
      }
      setIssued({ code: result.code, link: new URL(result.link, window.location.origin).href, expiresAt: result.expiresAt })
      setAccess({ expiresAt: result.expiresAt, revokedAt: null, hasInvite: true })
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
      setAccess((current) => (current ? { ...current, revokedAt: new Date().toISOString(), hasInvite: false } : current))
    })
  }

  async function share() {
    if (!link) return
    setCopied(null)
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: shop, text: "Your receptionist is ready", url: link })
        return
      } catch (shareError) {
        if (shareError instanceof DOMException && shareError.name === "AbortError") return
      }
    }
    await copy(link, "link")
  }

  async function copy(value: string, kind: "link" | "code") {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(kind)
    } catch {
      setError("Couldn't copy that. Select it and send it yourself.")
    }
  }

  return (
    <section data-owner-invite="">
      <h2>Owner link</h2>
      <p className="dp-access" role="status">{label}{live && (issued || access?.hasInvite) ? " · invite link" : ""}</p>
      {access && live && <p>Expires {new Intl.DateTimeFormat("en-US",{timeZone:"America/Chicago",month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}).format(new Date(access.expiresAt))} CT</p>}
      {link ? (
        <>
          <pre className="dp-invite">{link}</pre>
          <div className="dp-actions">
            <button type="button" className="dp-btn" disabled={pending} onClick={() => { void copy(link, "link") }}>{copied === "link" ? "Copied" : "Copy link"}</button>
            <button type="button" className="dp-btn-line" disabled={pending} onClick={() => { void share() }}>Share</button>
          </div>
        </>
      ) : (
        <p>{live && slug ? `Owner sign-in · /o/${slug}. Rotate access to share a new link.` : "A link and a 6-digit code, good for 7 days."}</p>
      )}
      {issued ? (
        <>
          <p className="dp-code" translate="no">{issued.code}</p>
          <p>Code shown once, in case the link is not handy.</p>
          <button type="button" className="dp-btn-line" disabled={pending} onClick={() => { void copy(issued.code, "code") }}>{copied === "code" ? "Copied" : "Copy code"}</button>
        </>
      ) : null}
      <div className="dp-actions">
        <button type="button" className="dp-btn-line" disabled={pending} onClick={()=>live ? ask("Rotate") : issue()}>{live || issued ? "Rotate link" : "Create link"}</button>
        {live || issued ? <button type="button" className="dp-btn-line" disabled={pending} onClick={()=>ask("Revoke")}>Revoke</button> : null}
      </div>
      {confirm && <Confirm title={`${confirm} owner access?`} action={confirm+" link"} pending={pending} description={`The current link, passcode and signed-in sessions for ${shop} will stop working.`} cancel={()=>ask(null)} proceed={()=>{ask(null);if(confirm==="Revoke") revoke();else issue()}}/>}
      {pending && <p role="status">Updating access…</p>}
      {error ? <p role="alert" className="dp-error">{error}</p> : null}
    </section>
  )
}
