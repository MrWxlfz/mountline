import { notFound } from "next/navigation"
import { requireDemoAdmin } from "@/lib/auth/admin"
import { OwnerView } from "@/components/demo/owner-view"
import { DemoShell } from "@/components/demo/shell"
import { demoFixtureEnabled } from "@/lib/demo/fixture-mode"
import { getProfile, listCalls, openSession } from "@/lib/demo/store"

export default async function OwnerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const admin = await requireDemoAdmin(`/demo/${id}/owner`)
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
  const now = demoFixtureEnabled() ? "2026-12-15T18:00:00.000Z" : new Date().toISOString()
  return (
    <DemoShell crumbs={[{ href: "/demo", label: "Demos" }, { label: record.data.profile.businessName }]}>
    <OwnerView
      profileId={record.data.id}
      profile={record.data.profile}
      nowIso={now}
      live={(calls.ok ? calls.data : []).map((call) => ({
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
