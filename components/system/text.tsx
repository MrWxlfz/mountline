import { createElement, type ElementType, type ReactNode } from "react"

const tags = {
  display: "h1",
  "title-1": "h1",
  "title-2": "h2",
  "title-3": "h3",
  headline: "p",
  lead: "p",
  body: "p",
  callout: "p",
  label: "span",
  footnote: "p",
  tab: "span",
  mono: "span",
  "mono-sm": "span",
} as const

export type TypeRole = keyof typeof tags

export function Text({
  as,
  role,
  tone = "default",
  className = "",
  children,
}: {
  as?: keyof React.JSX.IntrinsicElements
  role: TypeRole
  tone?: "default" | "secondary" | "tertiary" | "danger"
  className?: string
  children: ReactNode
}) {
  const Tag = (as ?? tags[role]) as ElementType
  const toneClass = tone === "default" ? "" : ` tone-${tone}`
  return createElement(Tag, { className: `t-${role}${toneClass}${className ? ` ${className}` : ""}` }, children)
}
