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
    <form className="dp-card" onSubmit={submit}>
      <div className="dp-sets">
        <div className="dp-set">
          <div>
            <h3>Business name</h3>
          </div>
          <input type="text" aria-label="Business name" value={name} onChange={(event) => setName(event.target.value)} required />
        </div>
        <div className="dp-set">
          <div>
            <h3>Business type</h3>
          </div>
          <select aria-label="Business type" value={industry} onChange={(event) => setIndustry(event.target.value as DemoProfile["industry"])}>
            {industries.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </div>
        <div className="dp-set">
          <div>
            <h3>City</h3>
          </div>
          <input type="text" aria-label="City" value={city} onChange={(event) => setCity(event.target.value)} required />
        </div>
      </div>
      {error ? <p className="dp-error">{error}</p> : null}
      <div className="dp-actions">
        <button type="submit" className="dp-btn" disabled={pending}>{pending ? "Creating…" : "Create demo"}</button>
      </div>
    </form>
  )
}
