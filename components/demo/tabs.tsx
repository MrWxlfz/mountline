import Link from "next/link"

export type DemoTab = "overview" | "business" | "sam" | "callers" | "owner"

const items = [
  ["overview", "Overview"],
  ["business", "Business"],
  ["sam", "Sam"],
  ["callers", "Callers"],
] as const

export function DemoTabs({
  id,
  active,
  onSelect,
}: {
  id: string
  active: DemoTab
  onSelect?: (tab: Exclude<DemoTab, "owner">) => void
}) {
  return (
    <div className="dp-tabs" role="tablist" aria-label="Demo">
      {items.map(([key, label]) =>
        onSelect ? (
          <button key={key} type="button" role="tab" aria-selected={active === key} data-on={active === key} onClick={() => onSelect(key)}>
            {label}
          </button>
        ) : (
          <Link key={key} href={key === "overview" ? `/demo/${id}` : `/demo/${id}?tab=${key}`} role="tab" aria-selected={active === key} data-on={active === key}>
            {label}
          </Link>
        ),
      )}
      <Link href={`/demo/${id}/owner`} role="tab" aria-selected={active === "owner"} data-on={active === "owner"} aria-current={active === "owner" ? "page" : undefined}>
        Sample activity
      </Link>
    </div>
  )
}
