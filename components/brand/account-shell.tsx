import type { ReactNode } from "react"
import { IdentityFrame } from "@/components/mountline/identity-frame"

export function AccountShell({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return <IdentityFrame>{aside}{children}</IdentityFrame>
}

export function AccountMessage({
  eyebrow,
  title,
  children,
  actions,
}: {
  eyebrow: string
  title: ReactNode
  children?: ReactNode
  actions?: ReactNode
}) {
  return (
    <div className="accountMessage">
      <p className="miniLabel">{eyebrow}</p>
      <h1>{title}</h1>
      {children && <div className="sub">{children}</div>}
      {actions && <div className="accountActions">{actions}</div>}
    </div>
  )
}
