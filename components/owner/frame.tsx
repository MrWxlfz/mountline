import { setOwnerLead } from "@/app/o/actions"
import type { WorkspaceView } from "@/lib/workspaces/model"
import { WorkspaceFrame } from "./workspace-frame"

/** The /o route binds only sales-demo actions. Customer routes supply their own authenticated commands. */
export function OwnerFrame({ view, children }: { view: WorkspaceView; children: React.ReactNode }) {
  return <WorkspaceFrame view={view} update={setOwnerLead.bind(null, view.slug)}>{children}</WorkspaceFrame>
}
