import type { ReactNode } from "react"
import { Text } from "./text"
import { IconButton } from "./button"

export function Page({ children, density = "comfortable" }: { children: ReactNode; density?: "comfortable" | "compact" }) {
  return (
    <div className="ml-system page" data-density={density === "compact" ? "compact" : undefined}>
      <a className="skip" href="#content">Skip to content</a>
      {children}
    </div>
  )
}

export function Container({ size = "page", children }: { size?: "page" | "text" | "app"; children: ReactNode }) {
  return <div className="container" data-size={size}>{children}</div>
}

export function Stack({
  gap = 4,
  direction = "column",
  children,
  wrap,
}: {
  gap?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10 | 12
  direction?: "row" | "column"
  align?: string
  justify?: string
  wrap?: boolean
  children: ReactNode
}) {
  return <div className={`stack gap-${gap}`} data-direction={direction} data-wrap={wrap ? "true" : undefined}>{children}</div>
}

export function Section({
  id,
  title,
  lead,
  actions,
  layout = "stacked",
  divider,
  children,
}: {
  id?: string
  title?: string
  lead?: ReactNode
  actions?: ReactNode
  layout?: "stacked" | "definition"
  divider?: boolean
  children?: ReactNode
}) {
  return (
    <section className="section" id={id} data-layout={layout} data-divider={divider || undefined}>
      <Container>
        <div className="section-grid">
          {title ? (
            <div className="section-head">
              <Text role="title-2" as="h2">{title}</Text>
              {lead ? <div className="t-lead tone-secondary">{lead}</div> : null}
              {actions}
            </div>
          ) : null}
          <div>{children}</div>
        </div>
      </Container>
    </section>
  )
}

export function PageHeader({
  title,
  subtitle,
  back,
  actions,
}: {
  title: string
  subtitle?: ReactNode
  back?: { href: string; label: string }
  actions?: ReactNode
  large?: boolean
}) {
  return (
    <header className="app-title">
      {back ? <IconButton label={back.label} icon="back" href={back.href} /> : null}
      <Text role="title-1" as="h1">{title}</Text>
      {subtitle ? <div className="t-callout tone-secondary">{subtitle}</div> : null}
      {actions}
    </header>
  )
}
