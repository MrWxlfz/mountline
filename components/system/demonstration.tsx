import type { ReactNode } from "react"

export function Demonstration({ label = "Example", caption, children }: { label?: string; caption?: string; children: ReactNode }) {
  return (
    <figure className="demo-frame">
      {children}
      <figcaption className="t-footnote tone-secondary">{caption ?? label}</figcaption>
    </figure>
  )
}

export function CallSummary({
  kicker,
  time,
  name,
  summary,
  rows,
}: {
  kicker: string
  time: string
  name: string
  summary: string
  rows: readonly (readonly [string, string])[]
  caller?: string
  reason?: string
  details?: { term: string; detail: ReactNode }[]
}) {
  return (
    <div className="demo-card">
      <header>
        <span className="t-footnote">{kicker}</span>
        <span className="t-footnote nums">{time}</span>
      </header>
      <div className="hair" />
      <p className="t-headline">{name}</p>
      <p className="t-callout tone-secondary">{summary}</p>
      <div className="hair" />
      {rows.map(([term, detail]) => (
        <div className="desc-row" key={term}>
          <span className="t-callout tone-secondary">{term}</span>
          <span className="t-callout nums">{detail}</span>
        </div>
      ))}
    </div>
  )
}
