"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { Search } from "lucide-react"
import { Initials } from "./initials"
import type { DemoProfileRecord } from "@/lib/demo/fixture"

export function DemoList({
  demos,
  industries,
}: {
  demos: DemoProfileRecord[]
  industries: Record<string, string>
}) {
  const [query, setQuery] = useState("")
  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return demos
    return demos.filter((demo) => {
      const haystack = `${demo.profile.businessName} ${demo.profile.city} ${industries[demo.profile.industry] ?? ""}`.toLowerCase()
      return haystack.includes(needle)
    })
  }, [demos, industries, query])

  return (
    <>
      <div className="dp-bar">
        <div>
          <h1>Demos</h1>
          <p>A business, Sam’s answers, and a call you can run in the room.</p>
        </div>
        <div className="dp-actions">
          <label className="dp-search">
            <Search size={16} strokeWidth={1.75} aria-hidden="true" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search demos" aria-label="Search demos" />
          </label>
          <Link href="/demo/new" className="dp-btn">New demo</Link>
        </div>
      </div>
      {visible.length === 0 ? (
        <p className="dp-note">{demos.length === 0 ? "No demos yet." : "No demos match that search."}</p>
      ) : (
        <div className="dp-list">
          {visible.map((demo) => (
            <Link key={demo.id} href={`/demo/${demo.id}`} className="dp-card">
              <Initials name={demo.profile.businessName} color={demo.profile.brandColor} />
              <div>
                <h2>{demo.profile.businessName}</h2>
                <p>{demo.profile.city} · {industries[demo.profile.industry] ?? demo.profile.industry}</p>
              </div>
              <div className="dp-meta">
                <div>{labelStatus(demo.profile.status)}</div>
                <div>{demo.lastUsedAt ? "Opened recently" : "Not opened yet"}</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  )
}

function labelStatus(status: string) {
  if (status === "ready") return "Ready"
  if (status === "archived") return "Archived"
  return "Draft"
}
