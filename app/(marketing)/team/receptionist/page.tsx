import type { Metadata } from "next"
import { ReceptionistPortal } from "@/components/receptionist-portal/portal"
import { Studio } from "@/components/receptionist-portal/studio/studio"
import { requireNorthlineTeamMember } from "@/lib/auth/team"
import { loadState, loadStudioState } from "@/lib/console/retell"

export const metadata: Metadata = {
  title: { absolute: "Receptionist demo · Mountline" },
  robots: { index: false, follow: false },
}

/**
 * The team-only live-demo portal for the AI receptionist. Signed-out visitors
 * go to /id; signed-in non-team accounts go to /access-restricted. ?view=studio opens Receptionist
 * Studio, which builds a demo receptionist for any business.
 */
export default async function ReceptionistPortalPage({ searchParams }: { searchParams: Promise<{ view?: string | string[] }> }) {
  const { view } = await searchParams
  await requireNorthlineTeamMember(view === "studio" ? "/team/receptionist?view=studio" : "/team/receptionist")
  if (view === "studio") {
    return (
      <ReceptionistPortal view="studio">
        <Studio initial={await loadStudioState()} />
      </ReceptionistPortal>
    )
  }
  return <ReceptionistPortal view="line" initial={await loadState()} />
}
