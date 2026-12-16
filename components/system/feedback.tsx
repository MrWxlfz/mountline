import type { ReactNode } from "react"
import { Button } from "./button"
import { Text } from "./text"

export function EmptyState({ title, body, action }: { title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="empty">
      <Text role="title-3" as="p">{title}</Text>
      {body ? <Text role="body" tone="secondary">{body}</Text> : null}
      {action}
    </div>
  )
}

export function ErrorState({ title = "Something went wrong", body, retry }: { title?: string; body?: string; retry?: () => void }) {
  return (
    <div className="error-state" role="alert">
      <Text role="title-3" as="p">{title}</Text>
      {body ? <Text role="body" tone="secondary">{body}</Text> : null}
      {retry ? <Button variant="secondary" onClick={retry}>Try again</Button> : null}
    </div>
  )
}

export function Skeleton({ shape = "row", count = 3 }: { shape?: "row" | "text" | "block"; count?: number }) {
  return (
    <div aria-hidden="true">
      {Array.from({ length: count }, (_, index) => <div key={index} className="skeleton" data-shape={shape} />)}
    </div>
  )
}

export function Spinner({ size = 14 }: { size?: 14 | 20 }) {
  return <span className="spinner" data-size={size === 20 ? "20" : undefined} role="status" aria-label="Loading" />
}

export function Banner({ tone = "neutral", title, body, action }: { tone?: "neutral" | "danger"; title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="banner" data-tone={tone} role={tone === "danger" ? "alert" : "status"}>
      <p className="t-headline">{title}</p>
      {body ? <p className="t-callout">{body}</p> : null}
      {action}
    </div>
  )
}

export function StatusDot({ state, label }: { state: "live" | "paused" | "off" | "error" | "unset" | "call"; label: string }) {
  return (
    <span className="status" data-state={state}>
      <i />
      <span className="t-headline">{label}</span>
    </span>
  )
}
