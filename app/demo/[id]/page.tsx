import { notFound } from "next/navigation"
import { requireDemoAdmin } from "@/lib/auth/admin"
import { DemoShell } from "@/components/demo/shell"
import { Workspace } from "@/components/demo/workspace"
import { demoPortalNumber } from "@/lib/demo/phones"
import { demoRetellConfig } from "@/lib/demo/retell"
import { getProfile, openSession } from "@/lib/demo/store"
import { industries } from "@/lib/receptionist/studio/industries"

export default async function DemoWorkspacePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const admin = await requireDemoAdmin(`/demo/${id}`)
  const record = await getProfile(id)
  if (!record.ok) {
    if (record.reason === "not_found") notFound()
    return (
      <DemoShell current="demos">
        <p className="dp-note">{record.error}</p>
      </DemoShell>
    )
  }
  const session = await openSession(id, admin.userId)
  const options = industries.map((industry) => ({ id: industry.id, label: industry.label }))
  return (
    <DemoShell current="demos">
      <Workspace
        id={record.data.id}
        initial={record.data.profile}
        industries={options}
        sessionId={session.ok ? session.data.id : null}
        dialInEnabled={process.env.DEMO_DIAL_IN_ENABLED === "1"}
        dialInActive={session.ok ? session.data.dialInActive : false}
        number={demoPortalNumber()}
        callsConfigured={demoRetellConfig().ready}
      />
    </DemoShell>
  )
}
