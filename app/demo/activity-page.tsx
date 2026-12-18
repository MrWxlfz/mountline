import { notFound } from "next/navigation"
import { requireDemoAdmin } from "@/lib/auth/admin"
import { consoleActivity, listProfiles } from "@/lib/demo/store"
import { maskLast4 } from "@/lib/demo/phones"
import { customerEnabled, customerStorage, customerActivity, customerDirectory } from "@/lib/console/customers"
import { Activity, type ActivityItem } from "@/components/demo/activity"
import { DemoShell } from "@/components/demo/shell"

export type ActivityProps = {
  searchParams: Promise<{ profile?: string; scope?: string; page?: string; before?: string }>
}
const date = (at: string | null) =>
  at
    ? new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Chicago",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }).format(new Date(at))
    : "Time unavailable"

export async function ActivityPage({ kind, searchParams }: ActivityProps & { kind: "calls" | "requests" }) {
  const base = "/demo/" + kind
  await requireDemoAdmin(base)
  const q = await searchParams
  const scope = q.scope ?? "sales"
  if (!["sales", "production", "trial"].includes(scope)) notFound()
  const profile = q.profile || ""
  const page = Number(q.page ?? 1)
  if (!Number.isInteger(page) || page < 1 || page > 100000) notFound()
  const isCustomer = scope === "production" || scope === "trial"
  const offline = isCustomer && customerStorage() === "offline"
  const customers = isCustomer && customerEnabled()
    ? (await customerDirectory()).filter((workspace) => workspace.lifecycle !== "draft")
    : []
  const demos = !isCustomer ? await listProfiles() : null
  if (demos && !demos.ok) throw new Error("Could not read the demo directory")
  const options = isCustomer
    ? customers.map((c) => ({ id: c.id, name: c.business_name }))
    : (demos?.data ?? []).map((d) => ({ id: d.id, name: d.profile.businessName }))
  if (profile && !options.some((o) => o.id === profile)) notFound()
  const customer = customers.find((c) => c.id === profile)
  const data = !isCustomer
    ? await consoleActivity(kind, profile || null, page)
    : customer
      ? await customerActivity(customer, scope, kind, q.before || null, page)
      : { calls: [], requests: [] }
  const business = (id: string | null) => options.find((o) => o.id === id)?.name ?? "Unassigned demo"
  const href = (id: string | null) => (isCustomer ? "/demo/businesses" : id ? "/demo/" + id : "/demo")
  const items: ActivityItem[] =
    kind === "requests"
      ? data.requests.map((r) => ({
          id: r.id,
          business: business(r.profileId),
          name: business(r.profileId),
          date: date(r.createdAt),
          href: href(r.profileId),
          subject: r.message,
          message: r.message,
          transcript: [],
          facts: [],
          source: "Owner",
          duration: "",
          status: "",
        }))
      : data.calls.map((c) => {
          const fact = (pattern: RegExp) => c.extracted.find((item) => pattern.test(item.label))?.value
          const seconds = c.durationMs == null ? null : Math.round(c.durationMs / 1000)
          return {
            id: c.id,
            business: business(c.profileId),
            href: href(c.profileId),
            name: fact(/^(caller|name)$/i) || maskLast4(c.callerLast4),
            subject: fact(/^(issue|reason|request)$/i) || c.summary || c.status.replaceAll("_", " "),
            message: c.summary ?? "",
            date: date(c.startedAt),
            duration: seconds === null ? "" : Math.floor(seconds / 60) + "m " + (seconds % 60) + "s",
            status: c.status.replaceAll("_", " "),
            source: c.mode === "web" ? "Browser" : "Phone",
            facts: c.extracted,
            transcript: c.transcript,
          }
        })
  const query = new URLSearchParams({ scope, profile })
  const first = page > 1 || q.before ? base + "?" + query : null
  if (isCustomer && kind === "calls" && items.length > 25) query.set("before", items[24].id)
  else query.set("page", String(page + 1))
  return (
    <DemoShell crumbs={[{ label: kind === "calls" ? "Call history" : "Support requests" }]}>
      <Activity
        key={JSON.stringify(q)}
        items={items.slice(0, 25)}
        base={base}
        scope={scope}
        profile={profile}
        options={options}
        offline={offline}
        older={items.length > 25 ? base + "?" + query : null}
        first={first}
      />
    </DemoShell>
  )
}
