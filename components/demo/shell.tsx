import Link from "next/link"
import { Wordmark } from "@/components/brand/wordmark"
import { demoFixtureEnabled } from "@/lib/demo/fixture-mode"
import { DemoAccount } from "./account"

export function DemoShell({
  crumbs,
  children,
}: {
  crumbs: { href?: string; label: string }[]
  children: React.ReactNode
}) {
  return (
    <div className="dp-app">
      <header className="dp-top">
        <div className="dp-frame dp-bar">
          <div className="dp-top-left">
            <Link href="/demo" className="dp-logo" aria-label="Demo portal home">
              <Wordmark size={15} />
            </Link>
            <span className="dp-slash" aria-hidden="true">/</span>
            <nav className="dp-crumbs" aria-label="Breadcrumb">
              {crumbs.map((crumb, index) => {
                const last = index === crumbs.length - 1
                return (
                  <span key={`${crumb.label}-${index}`} className="dp-crumb">
                    {index > 0 ? <span className="dp-slash" aria-hidden="true">/</span> : null}
                    {crumb.href && !last ? <Link href={crumb.href}>{crumb.label}</Link> : <span aria-current={last ? "page" : undefined}>{crumb.label}</span>}
                  </span>
                )
              })}
            </nav>
          </div>
          <DemoAccount mode={demoFixtureEnabled() ? "local" : "clerk"} />
        </div>
      </header>
      <div className="dp-frame dp-main">{children}</div>
    </div>
  )
}
