import { notFound } from "next/navigation"
import { requireDemoAdmin } from "@/lib/auth/admin"
import { getProfile } from "@/lib/demo/store"
import { loadWorkspaceView } from "@/lib/demo/owner-view"
import { WorkspaceFrame } from "@/components/owner/workspace-frame"
import { CallsView } from "@/components/owner/calls-view"
import { Overview } from "@/components/owner/overview"
import "@/styles/base.css"
import "@/components/mountline/base.css"
import "@/components/mountline/owner.css"
import "@/components/mountline/application.css"
import "@/components/owner/product.css"
import "@/components/mountline/app-surface.css"

export default async function Preview({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; tab?: string[] }>
  searchParams: Promise<{ filter?: string }>
}) {
  const { id, tab } = await params
  await requireDemoAdmin(`/demo/${id}/preview`)
  if (tab && (tab.length !== 1 || tab[0] !== "calls")) notFound()
  const profile = await getProfile(id)
  if (!profile.ok) notFound()
  const view = await loadWorkspaceView({
    profile: profile.data,
    scope: { namespace: "sales", id: profile.data.id },
    access: null,
  })
  view.previewExit = `/demo/${id}`
  view.base = view.previewExit + "/preview"
  for (const row of [...view.calls, ...view.recent, ...view.callbacks, ...view.examples]) row.callbackTel = null
  const { filter } = await searchParams
  return (
    <WorkspaceFrame view={view}>
      {tab ? (
        <CallsView view={view} filter={filter === "done" || filter === "callback" ? filter : "all"} />
      ) : (
        <Overview view={view} />
      )}
    </WorkspaceFrame>
  )
}
