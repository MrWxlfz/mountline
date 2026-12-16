import Link from "next/link"
import type { ButtonHTMLAttributes, ReactNode } from "react"
import { Icon, type IconName } from "./icons"

type Variant = "primary" | "secondary" | "ghost" | "danger"
type Size = "sm" | "md" | "lg"

type Props = {
  variant?: Variant
  size?: Size
  loading?: boolean
  icon?: IconName
  href?: string
  children: ReactNode
} & ButtonHTMLAttributes<HTMLButtonElement>

export function Button({ variant = "primary", size = "md", loading, icon, href, children, disabled, type = "button", className: strippedClassName, ...rest }: Props) {
  void strippedClassName
  const className = "btn"
  const data = { "data-variant": variant, "data-size": size, "aria-busy": loading || undefined }
  const body = (
    <>
      {loading ? <span className="spinner" /> : icon ? <Icon name={icon} /> : null}
      <span>{children}</span>
    </>
  )
  if (href) {
    return (
      <Link className={className} href={href} data-variant={variant} data-size={size} aria-disabled={disabled || loading || undefined}>
        {body}
      </Link>
    )
  }
  return (
    <button className={className} type={type} disabled={disabled || loading} {...data} {...rest}>
      {body}
    </button>
  )
}

export function IconButton({ label, icon, size = "md", href, onClick }: { label: string; icon: IconName; size?: "sm" | "md"; href?: string; onClick?: () => void }) {
  if (href) {
    return (
      <a className="icon-btn" href={href} aria-label={label}>
        <Icon name={icon} size={size === "sm" ? "sm" : "md"} />
      </a>
    )
  }
  return (
    <button className="icon-btn" type="button" aria-label={label} onClick={onClick}>
      <Icon name={icon} size={size === "sm" ? "sm" : "md"} />
    </button>
  )
}

export function TextLink({ href, children, tone = "default", external }: { href: string; children: ReactNode; tone?: "default" | "secondary"; external?: boolean }) {
  const className = tone === "secondary" ? "text-link" : "text-link"
  const data = tone === "secondary" ? { "data-tone": "secondary" } : {}
  if (external) {
    return <a className={className} href={href} {...data}>{children}</a>
  }
  return <Link className={className} href={href} {...data}>{children}</Link>
}
