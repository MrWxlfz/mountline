import { notFound } from "next/navigation"
import { requireDemoAdmin } from "@/lib/auth/admin"
import { DemoShell } from "@/components/demo/shell"
import { Workspace } from "@/components/demo/workspace"
import { demoFixtureEnabled } from "@/lib/demo/fixture-mode"
import { lineState } from "@/lib/demo/line"
import { demoPortalNumber } from "@/lib/demo/phones"
import { demoRetellConfig } from "@/lib/demo/retell"
import { FIXTURE_INVITE_TOKEN } from "@/lib/demo/fixture-owner"
import { ownerInviteUrl } from "@/lib/demo/invite-token"
import { currentOwnerAccess, getProfile, listCalls, listLineSessions, listSupportMessages, openSession } from "@/lib/demo/store"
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
  const lineSessions = await listLineSessions()
  const access = await currentOwnerAccess(id)
  const notes = await listSupportMessages(id)
  const nowIso = demoFixtureEnabled() ? "2026-12-15T18:00:00.000Z" : new Date().toISOString()
  const line = lineState({
    paused: record.data.paused,
    status: record.data.profile.status,
    session: lineSessions.ok ? lineSessions.data.find((item) => item.profileId === id) ?? null : null,
    now: new Date(nowIso).getTime(),
  })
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
        line={line}
        slug={record.data.slug}
        ownerAccess={access.ok && access.data ? { expiresAt: access.data.expiresAt, revokedAt: access.data.revokedAt, hasInvite: Boolean(access.data.tokenHash) } : null}
        invitePreview={demoFixtureEnabled() && record.data.slug === "keller-family-dental" ? ownerInviteUrl(record.data.slug, FIXTURE_INVITE_TOKEN) : null}
        number={demoPortalNumber()}
        callsConfigured={demoRetellConfig().ready}
        initialTab={tab}
        previewLive={query.preview === "live"}
        nowIso={nowIso}
        notes={notes.ok ? notes.data.map((note) => ({ id: note.id, message: note.message, createdAt: note.createdAt })) : []}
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
