"use client"

import Link from "next/link"
import { useState } from "react"
import { ArrowUpRight, ChevronRight, Plus, Radio, Search, SlidersHorizontal } from "lucide-react"
import { Ridge } from "@/components/mountline/ridge"
import { useAppearance } from "@/components/mountline/appearance"
import { Initials } from "./initials"
import type { LineState } from "@/lib/demo/line"

type Row = {
  id: string
  businessName: string
  city: string
  industry: string
  brandColor: string
  status: string
  line: LineState
  until: string | null
  lastUsed: string | null
  updated: string
  invite: string
  expires: string | null
}

const date = (iso: string | null) =>
  iso
    ? new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        timeZone: "America/Chicago",
        hour: "numeric",
        minute: "2-digit",
      }).format(new Date(iso))
    : "Never"

export function DemoList({
  demos,
  number,
  enabled,
  failed,
  local,
}: {
  demos: Row[]
  number: string | null
  enabled: boolean
  failed: boolean
  local: boolean
}) {
  const { dark } = useAppearance()
  const [query, search] = useState("")
  const [filter, select] = useState("Current")
  const active = demos.filter((demo) => demo.line === "live")
  const assigned = active.length === 1 ? active[0] : null
  const available = enabled && !failed && active.length < 2
  const visible = demos.filter(
    (row) =>
      [row.businessName, row.city, row.industry].join(" ").toLowerCase().includes(query.trim().toLowerCase()) &&
      (filter === "Archived"
        ? row.status === "archived"
        : row.status !== "archived" && (filter === "Current" || row.status === filter.toLowerCase())),
  )
  return (
    <>
      <div className="dp-pagehead mc-heading">
        <h1>Sales demos</h1>
        <Link href="/demo/new" className="dp-btn">
          <Plus size={16} />
          New demo
        </Link>
      </div>
      <section className="mc-onair" aria-label="Shared demo line">
        <Ridge ink={!dark} />
        <div>
          <p className="mc-caption">
            <Radio size={17} />
            Shared demo line <span>{number}</span>
          </p>
          <h2>
            {failed || active.length > 1 ? "Check line assignment" : assigned?.businessName || "No demo assigned"}
          </h2>
          <p className="mc-meta">
            {!available ? (
              failed || active.length > 1 ? (
                "Refresh before changing the line."
              ) : (
                "Phone routing is off."
              )
            ) : assigned ? (
              <>
                <i className="dp-dot" data-tone="ok" />
                {local ? "Local assignment" : "Assigned"} · Until {date(assigned.until)} CT
              </>
            ) : (
              "Open a demo to assign Sam for seven days."
            )}
          </p>
        </div>
        <Link className="dp-btn-line" href={assigned ? `/demo/${assigned.id}#line` : "/demo/settings"}>
          {assigned ? "Manage line" : "View connections"}
          <ArrowUpRight size={15} />
        </Link>
      </section>
      <div className="mc-tools">
        <label className="mc-search">
          <Search size={17} />
          <input
            type="search"
            aria-label="Search demos"
            placeholder="Search demos"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <label className="mc-filter">
          <SlidersHorizontal size={15} />
          <select aria-label="Filter demos" value={filter} onChange={(e) => select(e.target.value)}>
            {["Current", "Ready", "Draft", "Archived"].map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
      </div>
      <section className="mc-table" aria-label="Demos">
        <div className="mc-row mc-labels" aria-hidden="true">
          <span>Business</span>
          <span>Demo status</span>
          <span>Owner access</span>
          <span>Updated · CT</span>
          <span />
        </div>
        {visible.map((row) => {
          const assigned = available && row.line === "live"
          const status = assigned
            ? "On demo line"
            : row.line === "paused"
              ? "Paused"
              : row.line === "expired"
                ? "Line expired"
                : row.status
          return (
            <Link key={row.id} className="mc-row" href={`/demo/${row.id}`}>
              <div className="mc-identity">
                <Initials name={row.businessName} color={row.brandColor} size={37} />
                <div>
                  <strong>{row.businessName}</strong>
                  <small>
                    {row.industry} · {row.city}
                  </small>
                </div>
              </div>
              <span className="mc-status" data-live={assigned}>
                <i className="dp-dot" data-tone={assigned ? "ok" : "idle"} />
                {status}
              </span>
              <div className="mc-access">
                {row.invite}
                {row.expires && row.invite !== "Expired" && <small>Until {date(row.expires)}</small>}
              </div>
              <span className="mc-when" title={`Last opened ${date(row.lastUsed)} CT`}>
                {date(row.updated)}
              </span>
              <ChevronRight className="mc-arrow" size={16} />
            </Link>
          )
        })}
        {!visible.length && (
          <div className="mc-empty" role="status">
            <h2>{demos.length ? "No matches" : "Create your first demo"}</h2>
            {demos.length ? (
              <button
                className="dp-btn-line"
                onClick={() => {
                  search("")
                  select("Current")
                }}
              >
                Clear filters
              </button>
            ) : (
              <Link href="/demo/new" className="dp-btn">
                New demo
              </Link>
            )}
          </div>
        )}
      </section>
      <p className="mc-count" aria-live="polite">
        {visible.length} {visible.length === 1 ? "demo" : "demos"} · Central time
      </p>
    </>
  )
}
