import Link from "next/link"
import { Phone, Settings } from "lucide-react"
import { Wordmark } from "@/components/brand/wordmark"

export function DemoShell({
  current,
  children,
}: {
  current: "demos" | "settings"
  children: React.ReactNode
}) {
  return (
    <div className="dp-app">
      <aside className="dp-rail">
        <Link href="/demo" aria-label="Demo portal home">
          <Wordmark size={16} />
        </Link>
        <nav aria-label="Demo portal">
          <Link href="/demo" className="nav" data-on={current === "demos"} aria-current={current === "demos" ? "page" : undefined}>
            <Phone size={16} strokeWidth={1.75} /> Demos
          </Link>
          <Link href="/demo/settings" className="nav" data-on={current === "settings"} aria-current={current === "settings" ? "page" : undefined}>
            <Settings size={16} strokeWidth={1.75} /> Settings
          </Link>
        </nav>
      </aside>
      <div className="dp-main">{children}</div>
    </div>
  )
}
