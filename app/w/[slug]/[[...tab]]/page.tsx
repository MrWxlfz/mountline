import { notFound } from "next/navigation"
import Link from "next/link"
import { z } from "zod"
import { WorkspaceFrame } from "@/components/owner/workspace-frame"
import { Overview } from "@/components/owner/overview"
import { CallsView } from "@/components/owner/calls-view"
import { customerEnabled } from "@/lib/console/customers"
import { owner, addressPattern } from "@/lib/customer/runtime"
import { workspace, type Snapshot } from "@/lib/customer/view"
import { Entry, Preferences } from "../controls"
import { callback } from "../../actions"

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; tab?: string[] }>
  searchParams: Promise<{ filter?: string; before?: string; invite?: string }>
}) {
  const { slug, tab } = await params,
    part = tab?.join("/") ?? ""
  if (
    !customerEnabled() ||
    slug.length > 64 ||
    !addressPattern.test(slug) ||
    !["", "calls", "settings", "receptionist"].includes(part)
  )
    notFound()
  const q = await searchParams
  // The marker forces navigation from an already open workspace. Secrets stay in the fragment.
  if (q.invite === "1") return <Entry slug={slug} />
  const filter = part === "calls" && (q.filter === "callback" || q.filter === "done") ? q.filter : "all"
  const before = part === "calls" && z.string().uuid().safeParse(q.before).success ? q.before : null
  const data: Snapshot | null = await owner(slug, "read", { filter, before })
  if (!data) return <Entry slug={slug} />
  const pending = !part && data.waiting ? await owner(slug, "read", { filter: "callback" }) : undefined
  const view = workspace(data, slug, pending)
  const page = view.base + "/calls?filter=" + filter
  return (
    <WorkspaceFrame view={view} update={callback.bind(null, slug)}>
      {!part ? (
        <Overview view={view} />
      ) : part === "calls" ? (
        <>
          <CallsView key={filter + (before || "")} view={view} filter={filter} />
          <nav aria-label="History pages" className="demoLine">
            {before && <Link href={page}>Newest calls</Link>}{" "}
            {data.rows && data.rows.length > 25 && (
              <Link href={page + "&before=" + data.rows[24].id}>Older calls →</Link>
            )}
          </nav>
        </>
      ) : (
        <Preferences slug={slug} data={{ ...data, rows: null }} sam={part === "receptionist"} />
      )}
    </WorkspaceFrame>
  )
}
