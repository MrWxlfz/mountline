"use client"

import { useState, useTransition } from "react"
import { createDemo } from "@/app/demo/actions"
import { ShopFields } from "@/components/demo/shop-fields"
import { newDemoDraft, type DemoProfile } from "@/lib/demo/schema"

export function NewDemo({ industries }: { industries: { id: string; label: string }[] }) {
  const [draft, setDraft] = useState<DemoProfile>(() => ({ ...newDemoDraft(), businessName: "" }))
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  function patch<K extends keyof DemoProfile>(key: K, value: DemoProfile[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
    setError(null)
  }

  function submit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)
    const input = { ...draft }
    delete (input as { greeting?: string }).greeting
    startTransition(async () => {
      const result = await createDemo(input)
      if (result && !result.ok) setError(result.error)
    })
  }

  return (
    <form className="dp-card" onSubmit={submit}>
      <ShopFields draft={draft} industries={industries} patch={patch} />
      {error ? <p className="dp-error">{error}</p> : null}
      <div className="dp-actions">
        <button type="submit" className="dp-btn" disabled={pending}>{pending ? "Creating…" : "Create demo"}</button>
      </div>
    </form>
  )
}
