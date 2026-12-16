import Link from "next/link"
import type { ReactNode } from "react"
import { Icon } from "./icons"

export function List({ header, footer, children }: { header?: string; footer?: ReactNode; children: ReactNode; inset?: boolean }) {
  return (
    <section className="group">
      {header ? <h2 className="t-footnote group-label">{header}</h2> : null}
      <div className="list">{children}</div>
      {footer ? <div className="list-footer t-footnote tone-secondary">{footer}</div> : null}
    </section>
  )
}

export function ListRow({
  title,
  subtitle,
  meta,
  trailing,
  href,
  onClick,
  emphasis,
  destructive,
  actions,
}: {
  title: string
  subtitle?: string
  meta?: string
  leading?: ReactNode
  trailing?: "chevron" | ReactNode
  href?: string
  onClick?: () => void
  emphasis?: boolean
  destructive?: boolean
  actions?: ReactNode
}) {
  const main = (
    <>
      <span className="t-headline" data-emphasis={emphasis || undefined}>{title}</span>
      {subtitle ? <span className="t-callout tone-secondary">{subtitle}</span> : null}
    </>
  )
  const side = (
    <span className="list-side">
      {meta ? <span className="t-footnote list-meta nums">{meta}</span> : null}
      {actions}
      {trailing === "chevron" ? <Icon name="chevron" /> : trailing}
    </span>
  )
  if (href) {
    return (
      <div className="list-row" data-destructive={destructive || undefined}>
        <Link className="list-main" href={href}>{main}</Link>
        {side}
      </div>
    )
  }
  return (
    <div className="list-row">
      <button type="button" className="list-main" onClick={onClick}>{main}</button>
      {side}
    </div>
  )
}

export function DescriptionList({ items }: { items: { term: string; detail: ReactNode }[]; layout?: "stacked" | "columns" }) {
  return (
    <dl className="desc">
      {items.map((item) => (
        <div className="desc-row" key={item.term}>
          <dt className="t-callout">{item.term}</dt>
          <dd className="t-callout nums">{item.detail}</dd>
        </div>
      ))}
    </dl>
  )
}
