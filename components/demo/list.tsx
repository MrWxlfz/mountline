"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { Initials } from "./initials"
import type { DemoProfileRecord } from "@/lib/demo/fixture"
import { lineStateLabel, type LineState } from "@/lib/demo/line"

export function DemoList({
  demos,
  industries,
  lines,
}: {
  demos: DemoProfileRecord[]
  industries: Record<string, string>
  lines: Record<string, LineState>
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
      <div className="dp-pagehead">
        <div>
          <h1>Demos</h1>
          <p>Shops you can put on the demo line.</p>
        </div>
        <div className="dp-pagehead-actions">
          <label className="dp-search">
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search demos" aria-label="Search demos" />
          </label>
          <Link href="/demo/new" className="dp-btn">New demo</Link>
        </div>
      </div>
      {visible.length === 0 ? (
        <div className="dp-empty">
          <div>
            <p>{demos.length === 0 ? "No demos yet." : "No demos match that search."}</p>
            {demos.length === 0 ? <p className="dp-quiet">Create one, then put it on the line.</p> : null}
          </div>
          {demos.length === 0 ? <Link href="/demo/new" className="dp-btn">New demo</Link> : null}
        </div>
      ) : (
        <>
        <div className="dp-home-cards">
          {visible.map((demo) => {
            const state = lines[demo.id] ?? "off"
            return (
              <Link key={demo.id} href={`/demo/${demo.id}`} className="dp-home-card">
                <span className="dp-tname">
                  <Initials name={demo.profile.businessName} color={demo.profile.brandColor} size={36} />
                  <span>
                    <strong>{demo.profile.businessName}</strong>
                    <small>{demo.profile.city}</small>
                  </span>
                </span>
                <Status state={state} fallback={demo.profile.status} />
              </Link>
            )
          })}
        </div>
        <div className="dp-table" role="table" aria-label="Demos">
          <div className="dp-thead" role="row">
            <span>Name</span>
            <span>Type</span>
            <span>City</span>
            <span>Status</span>
            <span>Last opened</span>
            <span>Updated</span>
          </div>
          {visible.map((demo) => (
            <Link key={demo.id} href={`/demo/${demo.id}`} className="dp-trow" role="row">
              <span className="dp-tname">
                <Initials name={demo.profile.businessName} color={demo.profile.brandColor} size={22} />
                <span>{demo.profile.businessName}</span>
              </span>
              <span>{industries[demo.profile.industry] ?? demo.profile.industry}</span>
              <span>{demo.profile.city}</span>
              <span><Status state={lines[demo.id] ?? "off"} fallback={demo.profile.status} /></span>
              <span className="dp-mono">{formatWhen(demo.lastUsedAt)}</span>
              <span className="dp-mono">{formatWhen(demo.updatedAt)}</span>
            </Link>
          ))}
        </div>
        </>
      )}
    </>
  )
}

function Status({ state, fallback }: { state: LineState; fallback: string }) {
  const tone = state === "live" ? "ok" : state === "paused" || state === "expired" ? "wait" : "idle"
  const label = state === "off" ? labelStatus(fallback) : lineStateLabel(state)
  return (
    <span className="dp-status">
      <i className="dp-dot" data-tone={tone} aria-hidden="true" />
      {label}
    </span>
  )
}

function labelStatus(status: string) {
  if (status === "ready") return "Ready"
  if (status === "archived") return "Archived"
  return "Draft"
}

function formatWhen(iso: string | null) {
  if (!iso) return "—"
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return "—"
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(date)
}
