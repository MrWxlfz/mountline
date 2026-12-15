"use client"

import { useState, useTransition } from "react"
import { createDemo } from "@/app/demo/actions"
import { calculatorDefaults } from "@/lib/demo/calculator"
import { newDemoDraft } from "@/lib/demo/schema"
import type { DemoProfile } from "@/lib/demo/schema"

export function NewDemo({ industries }: { industries: { id: string; label: string }[] }) {
  const [name, setName] = useState("")
  const [industry, setIndustry] = useState<DemoProfile["industry"]>("dental")
  const [city, setCity] = useState("Keller")
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  function submit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)
    let input: unknown
    try {
      const draft = newDemoDraft({ businessName: name, industry, city })
      const next = { ...draft, ...calculatorDefaults(industry) }
      delete (next as { greeting?: string }).greeting
      input = next
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Check the form.")
      return
    }
    startTransition(async () => {
      const result = await createDemo(input)
      if (result && !result.ok) setError(result.error)
    })
  }

  return (
    <form className="dp-panel dp-fields" onSubmit={submit}>
      <label>
        <span>Business name</span>
        <input type="text" value={name} onChange={(event) => setName(event.target.value)} required />
      </label>
      <label>
        <span>Business type</span>
        <select value={industry} onChange={(event) => setIndustry(event.target.value as DemoProfile["industry"])}>
          {industries.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select>
      </label>
      <label>
        <span>City</span>
        <input type="text" value={city} onChange={(event) => setCity(event.target.value)} required />
      </label>
      {error ? <p className="dp-error">{error}</p> : null}
      <button type="submit" className="dp-btn" disabled={pending}>{pending ? "Creating…" : "Create demo"}</button>
    </form>
  )
}
