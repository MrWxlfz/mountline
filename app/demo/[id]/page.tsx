import { notFound } from "next/navigation"
import { requireDemoAdmin } from "@/lib/auth/admin"
import { DemoShell } from "@/components/demo/shell"
import { Workspace } from "@/components/demo/workspace"
import { demoFixtureEnabled } from "@/lib/demo/fixture-mode"
import { demoPortalNumber } from "@/lib/demo/phones"
import { demoRetellConfig } from "@/lib/demo/retell"
import { getProfile, listCalls, openSession } from "@/lib/demo/store"
import { industries } from "@/lib/receptionist/studio/industries"

export default async function DemoWorkspacePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ tab?: string; preview?: string }>
}) {
  const { id } = await params
  const query = await searchParams
  const admin = await requireDemoAdmin(`/demo/${id}`)
  const record = await getProfile(id)
  if (!record.ok) {
    if (record.reason === "not_found") notFound()
    return (
      <DemoShell crumbs={[{ href: "/demo", label: "Demos" }]}>
        <p className="dp-note">{record.error}</p>
      </DemoShell>
    )
  }
  const session = await openSession(id, admin.userId)
  const calls = session.ok ? await listCalls(session.data.id) : { ok: true as const, data: [] }
  const nowIso = demoFixtureEnabled() ? "2026-12-15T18:00:00.000Z" : new Date().toISOString()
  const options = industries.map((industry) => ({ id: industry.id, label: industry.label }))
  const tab = query.tab === "business" || query.tab === "sam" || query.tab === "callers" || query.tab === "overview" ? query.tab : "overview"
  return (
    <DemoShell crumbs={[{ href: "/demo", label: "Demos" }, { label: record.data.profile.businessName }]}>
      <Workspace
        id={record.data.id}
        initial={record.data.profile}
        industries={options}
        sessionId={session.ok ? session.data.id : null}
        dialInEnabled={process.env.DEMO_DIAL_IN_ENABLED === "1"}
        dialInActive={session.ok ? session.data.dialInActive : false}
        number={demoPortalNumber()}
        callsConfigured={demoRetellConfig().ready}
        initialTab={tab}
        previewLive={query.preview === "live"}
        nowIso={nowIso}
        calls={(calls.ok ? calls.data : []).map((call) => ({
          id: call.id,
          startedAt: call.startedAt,
          callerLast4: call.callerLast4,
          summary: call.summary,
          transcript: call.transcript,
          extracted: call.extracted,
        }))}
      />
    </DemoShell>
  )
}
