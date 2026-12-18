import "server-only"
import { databaseCredentials } from "../auth/isolation.ts"

import { randomUUID } from "node:crypto"
import { createAdminClient } from "@/lib/supabase/admin"
import { liveDialIn, sessionAfterArchive } from "./dial-in.ts"
import { reduceDemoCall, type DemoCallEvent, type DemoCallSnapshot } from "./events.ts"
import {
  FIXTURE_AUTO_ID,
  FIXTURE_DENTAL_ID,
  FIXTURE_DENTAL_SESSION,
  fixtureLiveCall,
  fixtureProfiles,
  fixtureSession,
  type DemoProfileRecord,
} from "./fixture.ts"
import { FIXTURE_AUTO_INVITE_TOKEN, FIXTURE_INVITE_TOKEN, FIXTURE_OWNER_CODE } from "./fixture-owner.ts"
import { demoFixtureEnabled } from "./fixture-mode.ts"
import { createInviteToken, hashInviteToken } from "./invite-token.ts"
import { createPasscode, hashPasscode, OWNER_ACCESS_MS, resolveOwnerSecret } from "./owner-access.ts"
import { emptyOwnerApp, parseOwnerApp, withLeadDone, type OwnerAppState } from "./owner-settings.ts"
import { SUPPORT_HOURLY_LIMIT } from "./support.ts"
import { validateDemoProfile, type DemoProfile } from "./schema.ts"
import { shopSlug } from "./slug.ts"

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export type StoreSuccess<T> = { ok: true; data: T }
export type StoreFailure = { ok: false; reason: "not_configured" | "not_found" | "error"; error: string }
export type StoreResult<T> = StoreSuccess<T> | StoreFailure

export type DemoSession = {
  id: string
  profileId: string
  startedAt: string
  endedAt: string | null
  dialInActive: boolean
  dialInExpiresAt: string | null
  createdBy: string
}

export type StoredCall = DemoCallSnapshot & { id: string }

export type OwnerAccessRecord = {
  id: string
  profileId: string
  codeHash: string
  tokenHash: string | null
  expiresAt: string
  revokedAt: string | null
  createdAt: string
  createdBy: string
  firstSeenAt: string | null
}

export type SupportMessage = {
  id: string
  profileId: string
  slug: string
  message: string
  createdAt: string
}

type Memory = {
  profiles: DemoProfileRecord[]
  sessions: DemoSession[]
  calls: StoredCall[]
  access: OwnerAccessRecord[]
  attempts: { slug: string; ipHash: string; at: number }[]
  support: SupportMessage[]
}

function memory(): Memory {
  const holder = globalThis as typeof globalThis & { __mountlineDemoFixture?: Memory }
  if (!holder.__mountlineDemoFixture) {
    const dental = fixtureProfiles.find((item) => item.id === FIXTURE_DENTAL_ID)!
    const live = fixtureLiveCall(dental.profile)
    const secret = resolveOwnerSecret() ?? "fixture-owner-secret"
    const codeHash = hashPasscode(FIXTURE_OWNER_CODE, secret)
    const accessExpiry = new Date(Date.now() + OWNER_ACCESS_MS).toISOString()
    holder.__mountlineDemoFixture = {
      profiles: structuredClone(fixtureProfiles),
      sessions: fixtureProfiles.map((item) => fixtureSession(item.id)),
      access: [FIXTURE_DENTAL_ID, FIXTURE_AUTO_ID].map((profileId) => ({
        id: randomUUID(),
        profileId,
        codeHash,
        tokenHash: hashInviteToken(profileId === FIXTURE_DENTAL_ID ? FIXTURE_INVITE_TOKEN : FIXTURE_AUTO_INVITE_TOKEN),
        expiresAt: accessExpiry,
        revokedAt: null,
        createdAt: new Date().toISOString(),
        createdBy: "fixture-admin",
        firstSeenAt: null,
      })),
      attempts: [],
      support: [
        {
          id: "d1111111-1111-4111-8111-111111111199",
          profileId: FIXTURE_DENTAL_ID,
          slug: dental.slug ?? "keller-family-dental",
          message: "The greeting sounds right. Can the after-hours line say we're closed?",
          createdAt: "2026-12-15T15:10:00.000Z",
        },
      ],
      calls: [
        {
          id: "d1111111-1111-4111-8111-111111111114",
          retellCallId: "call_fixture_live",
          profileId: FIXTURE_DENTAL_ID,
          sessionId: FIXTURE_DENTAL_SESSION,
          demoCallId: "d1111111-1111-4111-8111-111111111114",
          mode: "inbound",
          status: "in_progress",
          callerLast4: "0142",
          summary: null,
          transcript: [],
          extracted: [],
          durationMs: null,
          costCents: null,
          disconnectionReason: null,
          startedAt: new Date(Date.now() - 42_000).toISOString(),
          endedAt: null,
        },
        {
          id: live.id,
          retellCallId: "call_fixture_elena",
          profileId: FIXTURE_DENTAL_ID,
          sessionId: FIXTURE_DENTAL_SESSION,
          demoCallId: live.id,
          mode: "web",
          status: "ended",
          callerLast4: live.callbackLast4,
          summary: live.summary,
          transcript: live.transcript,
          extracted: live.extracted,
          durationMs: 86_000,
          costCents: null,
          disconnectionReason: "user_hangup",
          startedAt: live.at,
          endedAt: "2026-12-15T16:33:26.000Z",
        },
      ],
    }
    if (demoFixtureEnabled() && process.env.DEMO_FIXTURE_WORKSPACE === "1") {
      const sample = holder.__mountlineDemoFixture
      const profile = sample.profiles.find(item => item.id === FIXTURE_DENTAL_ID)!
      const finished = sample.calls[1]
      const now = Date.now()
      sample.sessions[0].dialInExpiresAt = new Date(now + 86_400_000).toISOString()
      finished.startedAt = new Date(now - 38 * 60_000).toISOString()
      finished.endedAt = new Date(now - 38 * 60_000 + 86_000).toISOString()
      finished.extracted.push({ label: "Best time", value: "Before noon" })
      const requests = [
        ["Theo Brooks", "New patient exam", "After 2 PM"],
        ["Ava Richards", "Checking on a referral", ""],
        ["Daniel Kim", "Question about a cleaning", ""],
        ["Olivia James", "Insurance paperwork", ""],
        ["Ben Garcia", "Directions to the office", ""],
        ["Lauren Price", "Asked about weekend hours", ""],
      ]
      requests.forEach(([caller, request, best], i) => {
        const id = `d1111111-1111-4111-8111-11111111112${i}`
        const start = now - (i + 1) * 84 * 60_000
        const durationMs = (61 + i * 7) * 1000
        sample.calls.push({
          ...finished, id, demoCallId: id, retellCallId: "fixture_review_" + i,
          summary: `${caller} called about ${request.toLowerCase()}.`,
          extracted: [{ label: "Caller", value: caller }, { label: "Request", value: request }, { label: "Best time", value: best }],
          transcript: [], callerLast4: "011" + i, startedAt: new Date(start).toISOString(),
          endedAt: new Date(start + durationMs).toISOString(), durationMs,
        })
        if (i > 0) profile.ownerApp.doneLeadIds.push(id)
      })
    }
  }
  return holder.__mountlineDemoFixture
}

function configured() {
  return Boolean(databaseCredentials())
}

function failure(error: { message?: string; code?: string } | null, fallback: string): StoreFailure {
  const message = error?.message ?? fallback
  if (error?.code === "42P01" || error?.code === "42883" || /demo_|schema cache|does not exist/i.test(message)) {
    return { ok: false, reason: "not_configured", error: "The demo portal tables aren't in the database yet." }
  }
  console.error("[demo]", message)
  return { ok: false, reason: "error", error: fallback }
}

function client() {
  return createAdminClient()
}

export async function listProfiles(): Promise<StoreResult<DemoProfileRecord[]>> {
  if (demoFixtureEnabled()) return { ok: true, data: memory().profiles }
  if (!configured()) return { ok: false, reason: "not_configured", error: "Demo storage isn't configured yet." }
  const { data, error } = await client().from("demo_profiles").select("*").order("updated_at", { ascending: false })
  if (error) return failure(error, "Couldn't load demos.")
  return { ok: true, data: (data ?? []).map(rowToProfile).filter((item): item is DemoProfileRecord => Boolean(item)) }
}

export async function getProfile(id: string): Promise<StoreResult<DemoProfileRecord>> {
  if (!UUID.test(id)) return { ok: false, reason: "not_found", error: "That demo doesn't exist." }
  if (demoFixtureEnabled()) {
    const found = memory().profiles.find((item) => item.id === id)
    return found ? { ok: true, data: found } : { ok: false, reason: "not_found", error: "That demo doesn't exist." }
  }
  if (!configured()) return { ok: false, reason: "not_configured", error: "Demo storage isn't configured yet." }
  const { data, error } = await client().from("demo_profiles").select("*").eq("id", id).maybeSingle()
  if (error) return failure(error, "Couldn't load that demo.")
  const profile = data ? rowToProfile(data) : null
  return profile ? { ok: true, data: profile } : { ok: false, reason: "not_found", error: "That demo doesn't exist." }
}

export async function createProfile(profile: DemoProfile, actor: string): Promise<StoreResult<DemoProfileRecord>> {
  const now = new Date().toISOString()
  if (demoFixtureEnabled()) {
    const store = memory()
    const record: DemoProfileRecord = {
      id: randomUUID(),
      createdAt: now,
      updatedAt: now,
      lastUsedAt: null,
      createdBy: actor,
      slug: shopSlug(profile.businessName, store.profiles.map((item) => item.slug).filter((item): item is string => Boolean(item))),
      paused: false,
      ownerApp: emptyOwnerApp(),
      profile,
    }
    store.profiles.unshift(record)
    return { ok: true, data: record }
  }
  if (!configured()) return { ok: false, reason: "not_configured", error: "Demo storage isn't configured yet." }
  const slug = shopSlug(profile.businessName)
  let inserted = await client().from("demo_profiles").insert(profileToRow(profile, actor, true, slug)).select("*").single()
  if (inserted.error?.code === "23505") {
    inserted = await client().from("demo_profiles").insert(profileToRow(profile, actor, true, shopSlug(profile.businessName, [slug]))).select("*").single()
  }
  const { data, error } = inserted
  if (error) return failure(error, "Couldn't create that demo.")
  const record = rowToProfile(data)
  if (!record) return { ok: false, reason: "error", error: "Couldn't read the demo back." }
  void audit(actor, "profile.create", record.id, null)
  return { ok: true, data: record }
}

export async function updateProfile(id: string, profile: DemoProfile, actor: string): Promise<StoreResult<DemoProfileRecord>> {
  if (!UUID.test(id)) return { ok: false, reason: "not_found", error: "That demo doesn't exist." }
  if (demoFixtureEnabled()) {
    const found = memory().profiles.find((item) => item.id === id)
    if (!found) return { ok: false, reason: "not_found", error: "That demo doesn't exist." }
    found.profile = profile
    found.updatedAt = new Date().toISOString()
    return { ok: true, data: found }
  }
  if (!configured()) return { ok: false, reason: "not_configured", error: "Demo storage isn't configured yet." }
  const row = profileToRow(profile, actor, false)
  const { data, error } = await client().from("demo_profiles").update(row).eq("id", id).select("*").maybeSingle()
  if (error) return failure(error, "Couldn't save that demo.")
  const record = data ? rowToProfile(data) : null
  if (!record) return { ok: false, reason: "not_found", error: "That demo doesn't exist." }
  void audit(actor, "profile.update", id, null)
  return { ok: true, data: record }
}

export async function duplicateProfile(id: string, actor: string): Promise<StoreResult<DemoProfileRecord>> {
  const current = await getProfile(id)
  if (!current.ok) return current
  const copy = {
    ...current.data.profile,
    businessName: `${current.data.profile.businessName} copy`.slice(0, 80),
    status: "draft" as const,
  }
  return createProfile(copy, actor)
}

export async function archiveProfile(id: string, actor: string): Promise<StoreResult<DemoProfileRecord>> {
  const current = await getProfile(id)
  if (!current.ok) return current
  const closed = await endOpenSessions(id)
  if (!closed.ok) return closed
  return updateProfile(id, { ...current.data.profile, status: "archived" }, actor)
}

async function endOpenSessions(profileId: string): Promise<StoreResult<{ closed: true }>> {
  const now = new Date().toISOString()
  if (demoFixtureEnabled()) {
    for (const session of memory().sessions) {
      if (session.profileId !== profileId) continue
      Object.assign(session, sessionAfterArchive(session, now))
    }
    return { ok: true, data: { closed: true } }
  }
  if (!configured()) return { ok: false, reason: "not_configured", error: "Demo storage isn't configured yet." }
  const supabase = client()
  const ended = await supabase
    .from("demo_sessions")
    .update({ ended_at: now, dial_in_active: false, dial_in_expires_at: null })
    .eq("profile_id", profileId)
    .is("ended_at", null)
  if (ended.error) return failure(ended.error, "Couldn't end the demo session.")
  const cleared = await supabase
    .from("demo_sessions")
    .update({ dial_in_active: false, dial_in_expires_at: null })
    .eq("profile_id", profileId)
    .eq("dial_in_active", true)
  if (cleared.error) return failure(cleared.error, "Couldn't turn dial-in off.")
  return { ok: true, data: { closed: true } }
}

export async function openSession(profileId: string, actor: string): Promise<StoreResult<DemoSession>> {
  if (!UUID.test(profileId)) return { ok: false, reason: "not_found", error: "That demo doesn't exist." }
  if (demoFixtureEnabled()) {
    const store = memory()
    let session = store.sessions.find((item) => item.profileId === profileId && !item.endedAt)
    if (!session) {
      session = { ...fixtureSession(profileId), id: randomUUID(), profileId, startedAt: new Date().toISOString(), endedAt: null, dialInActive: false, dialInExpiresAt: null, createdBy: actor }
      store.sessions.unshift(session)
    }
    const profile = store.profiles.find((item) => item.id === profileId)
    if (profile) profile.lastUsedAt = new Date().toISOString()
    return { ok: true, data: session }
  }
  if (!configured()) return { ok: false, reason: "not_configured", error: "Demo storage isn't configured yet." }
  const supabase = client()
  const { data: existing, error: readError } = await supabase
    .from("demo_sessions")
    .select("*")
    .eq("profile_id", profileId)
    .is("ended_at", null)
    .order("started_at", { ascending: false })
    .limit(1)
    .maybeSingle()
  if (readError) return failure(readError, "Couldn't open the demo session.")
  if (existing) {
    await supabase.from("demo_profiles").update({ last_used_at: new Date().toISOString() }).eq("id", profileId)
    return { ok: true, data: rowToSession(existing) }
  }
  const { data, error } = await supabase.from("demo_sessions").insert({ profile_id: profileId, created_by: actor }).select("*").single()
  if (error) return failure(error, "Couldn't open the demo session.")
  await supabase.from("demo_profiles").update({ last_used_at: new Date().toISOString() }).eq("id", profileId)
  return { ok: true, data: rowToSession(data) }
}

export async function resetProfile(profileId: string, actor: string): Promise<StoreResult<{ cleared: number }>> {
  if (!UUID.test(profileId)) return { ok: false, reason: "not_found", error: "That demo doesn't exist." }
  if (demoFixtureEnabled()) {
    const store = memory()
    const before = store.calls.length
    store.calls = store.calls.filter((call) => call.profileId !== profileId)
    for (const session of store.sessions) {
      if (session.profileId === profileId) {
        session.endedAt = new Date().toISOString()
        session.dialInActive = false
        session.dialInExpiresAt = null
      }
    }
    return { ok: true, data: { cleared: before - store.calls.length } }
  }
  if (!configured()) return { ok: false, reason: "not_configured", error: "Demo storage isn't configured yet." }
  const supabase = client()
  const { data: sessions, error: sessionError } = await supabase.from("demo_sessions").select("id").eq("profile_id", profileId)
  if (sessionError) return failure(sessionError, "Couldn't reset the demo.")
  const ids = (sessions ?? []).map((item) => item.id as string)
  let cleared = 0
  if (ids.length) {
    const removed = await supabase.from("demo_calls").delete({ count: "exact" }).in("session_id", ids)
    if (removed.error) return failure(removed.error, "Couldn't reset the demo.")
    cleared = removed.count ?? 0
    const ended = await supabase
      .from("demo_sessions")
      .update({ ended_at: new Date().toISOString(), dial_in_active: false, dial_in_expires_at: null })
      .in("id", ids)
    if (ended.error) return failure(ended.error, "Couldn't reset the demo.")
  }
  void audit(actor, "session.reset", profileId, null)
  return { ok: true, data: { cleared } }
}

export async function setDialIn(sessionId: string, active: boolean, actor: string): Promise<StoreResult<DemoSession>> {
  if (!UUID.test(sessionId)) return { ok: false, reason: "not_found", error: "That session doesn't exist." }
  const expires = active ? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() : null
  if (demoFixtureEnabled()) {
    const store = memory()
    const session = store.sessions.find((item) => item.id === sessionId && !item.endedAt)
    if (!session) return { ok: false, reason: "not_found", error: "That session doesn't exist." }
    if (active) for (const other of store.sessions) other.dialInActive = false
    session.dialInActive = active
    session.dialInExpiresAt = expires
    return { ok: true, data: session }
  }
  if (!configured()) return { ok: false, reason: "not_configured", error: "Demo storage isn't configured yet." }
  const supabase = client()
  if (active) {
    const target = await supabase.from("demo_sessions").select("id").eq("id",sessionId).is("ended_at",null).maybeSingle()
    if (target.error || !target.data) return {ok:false,reason:"not_found",error:"That session is closed. Reopen the demo before assigning it."}
    const cleared = await supabase.from("demo_sessions").update({ dial_in_active: false, dial_in_expires_at: null }).eq("dial_in_active", true).neq("id",sessionId)
    if (cleared.error) return failure(cleared.error,"Couldn’t release the previous assignment. Refresh the shared line and try again.")
  }
  const { data, error } = await supabase
    .from("demo_sessions")
    .update({ dial_in_active: active, dial_in_expires_at: expires })
    .eq("id", sessionId)
    .is("ended_at", null)
    .select("*")
    .maybeSingle()
  if (error) return failure(error, active ? "Assignment could not be confirmed. Refresh the directory and reassign the previous demo if the line is empty." : "Could not release the line. Refresh and try again.")
  if (!data) return { ok: false, reason: "not_found", error: "That session doesn't exist." }
  void audit(actor, active ? "dial_in.on" : "dial_in.off", data.profile_id as string, null)
  return { ok: true, data: rowToSession(data) }
}

export async function listCalls(sessionId: string): Promise<StoreResult<StoredCall[]>> {
  if (!UUID.test(sessionId)) return { ok: true, data: [] }
  if (demoFixtureEnabled()) return { ok: true, data: memory().calls.filter((call) => call.sessionId === sessionId) }
  if (!configured()) return { ok: false, reason: "not_configured", error: "Demo storage isn't configured yet." }
  const { data, error } = await client().from("demo_calls").select("*").eq("session_id", sessionId).order("created_at", { ascending: false })
  if (error) return failure(error, "Couldn't load calls.")
  return { ok: true, data: (data ?? []).map(rowToCall) }
}

export async function insertWebCall(input: { sessionId: string; profileId: string }): Promise<StoreResult<StoredCall>> {
  const now = new Date().toISOString()
  const call: StoredCall = {
    id: randomUUID(),
    retellCallId: null,
    profileId: input.profileId,
    sessionId: input.sessionId,
    demoCallId: null,
    mode: "web",
    status: "starting",
    callerLast4: null,
    summary: null,
    transcript: [],
    extracted: [],
    durationMs: null,
    costCents: null,
    disconnectionReason: null,
    startedAt: now,
    endedAt: null,
  }
  call.demoCallId = call.id
  if (demoFixtureEnabled()) {
    memory().calls.unshift(call)
    return { ok: true, data: call }
  }
  if (!configured()) return { ok: false, reason: "not_configured", error: "Demo storage isn't configured yet." }
  const { error } = await client().from("demo_calls").insert({
    id: call.id,
    session_id: call.sessionId,
    profile_id: call.profileId,
    mode: "web",
    status: "starting",
    started_at: now,
    transcript: [],
    extracted: [],
  })
  if (error) return failure(error, "Couldn't start the call record.")
  return { ok: true, data: call }
}

export async function attachRetellCall(id: string, retellCallId: string): Promise<StoreResult<StoredCall>> {
  if (demoFixtureEnabled()) {
    const call = memory().calls.find((item) => item.id === id)
    if (!call) return { ok: false, reason: "not_found", error: "That call doesn't exist." }
    call.retellCallId = retellCallId
    call.status = "in_progress"
    return { ok: true, data: call }
  }
  if (!configured()) return { ok: false, reason: "not_configured", error: "Demo storage isn't configured yet." }
  const { data, error } = await client()
    .from("demo_calls")
    .update({ retell_call_id: retellCallId, status: "in_progress" })
    .eq("id", id)
    .select("*")
    .maybeSingle()
  if (error) return failure(error, "Couldn't attach the call.")
  if (!data) return { ok: false, reason: "not_found", error: "That call doesn't exist." }
  return { ok: true, data: rowToCall(data) }
}

export async function finishStoredCall(id: string, patch: { summary?: string | null; transcript?: { role: string; text: string }[]; status?: string }): Promise<StoreResult<StoredCall>> {
  if (demoFixtureEnabled()) {
    const call = memory().calls.find((item) => item.id === id)
    if (!call) return { ok: false, reason: "not_found", error: "That call doesn't exist." }
    call.summary = call.summary ?? patch.summary ?? null
    if (!call.transcript.length && patch.transcript) call.transcript = patch.transcript
    call.status = patch.status ?? "ended"
    call.endedAt = call.endedAt ?? new Date().toISOString()
    return { ok: true, data: call }
  }
  if (!configured()) return { ok: false, reason: "not_configured", error: "Demo storage isn't configured yet." }
  const existing = await client().from("demo_calls").select("*").eq("id", id).maybeSingle()
  if (existing.error) return failure(existing.error, "Couldn't save the call.")
  if (!existing.data) return { ok: false, reason: "not_found", error: "That call doesn't exist." }
  const current = rowToCall(existing.data)
  const next = reduceDemoCall(current, {
    event: "call_ended",
    retellCallId: current.retellCallId ?? id,
    profileId: current.profileId,
    sessionId: current.sessionId,
    demoCallId: current.demoCallId,
    mode: current.mode,
    callerLast4: current.callerLast4,
    summary: patch.summary ?? null,
    transcript: patch.transcript ?? null,
    extracted: null,
    durationMs: null,
    costCents: null,
    disconnectionReason: null,
    startedAt: current.startedAt,
    endedAt: new Date().toISOString(),
  })
  const { data, error } = await client()
    .from("demo_calls")
    .update({
      status: next.status,
      summary: next.summary,
      transcript: next.transcript,
      ended_at: next.endedAt,
    })
    .eq("id", id)
    .select("*")
    .maybeSingle()
  if (error) return failure(error, "Couldn't save the call.")
  return { ok: true, data: data ? rowToCall(data) : { ...next, id } }
}

export async function applyCallEvent(event: DemoCallEvent): Promise<StoreResult<StoredCall>> {
  if (demoFixtureEnabled()) {
    const store = memory()
    const index = store.calls.findIndex((call) => call.retellCallId === event.retellCallId || (event.demoCallId && call.id === event.demoCallId))
    const existing = index >= 0 ? store.calls[index] : null
    const next = { ...reduceDemoCall(existing, event), id: existing?.id ?? event.demoCallId ?? randomUUID() }
    if (index >= 0) store.calls[index] = next
    else store.calls.unshift(next)
    return { ok: true, data: next }
  }
  if (!configured()) return { ok: false, reason: "not_configured", error: "Demo storage isn't configured yet." }
  const supabase = client()
  let existingQuery = supabase.from("demo_calls").select("*").limit(1)
  existingQuery = event.demoCallId
    ? existingQuery.or(`retell_call_id.eq.${event.retellCallId},id.eq.${event.demoCallId}`)
    : existingQuery.eq("retell_call_id", event.retellCallId)
  const existing = await existingQuery.maybeSingle()
  if (existing.error) return failure(existing.error, "Couldn't save the call event.")
  const current = existing.data ? rowToCall(existing.data) : null
  const reduced = reduceDemoCall(current, event)
  const id = current?.id ?? event.demoCallId ?? randomUUID()
  const row = {
    id,
    session_id: reduced.sessionId,
    profile_id: reduced.profileId,
    mode: reduced.mode,
    retell_call_id: event.retellCallId,
    status: reduced.status,
    caller_last4: reduced.callerLast4,
    started_at: reduced.startedAt,
    ended_at: reduced.endedAt,
    duration_ms: reduced.durationMs,
    cost_cents: reduced.costCents,
    summary: reduced.summary,
    transcript: reduced.transcript,
    extracted: reduced.extracted,
    disconnection_reason: reduced.disconnectionReason,
  }
  // Read-then-write. Upsert cannot target the partial unique index on retell_call_id without a migration.
  const write = current
    ? await supabase.from("demo_calls").update(row).eq("id", id).select("*").maybeSingle()
    : await supabase.from("demo_calls").insert(row).select("*").maybeSingle()
  if (write.error) return failure(write.error, "Couldn't save the call event.")
  return { ok: true, data: write.data ? rowToCall(write.data) : { ...reduced, id } }
}

export async function activeDialIn(): Promise<StoreResult<{ session: DemoSession; profile: DemoProfileRecord } | null>> {
  const now = Date.now()
  if (demoFixtureEnabled()) {
    const store = memory()
    for (const session of store.sessions) {
      const profile = store.profiles.find((item) => item.id === session.profileId)
      const live = liveDialIn(session, profile, now)
      if (live) return { ok: true, data: live }
    }
    return { ok: true, data: null }
  }
  if (!configured()) return { ok: true, data: null }
  const { data, error } = await client()
    .from("demo_sessions")
    .select("*")
    .eq("dial_in_active", true)
    .gt("dial_in_expires_at", new Date().toISOString())
    .order("dial_in_expires_at", { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) return failure(error, "Couldn't read dial-in.")
  if (!data) return { ok: true, data: null }
  const profile = await getProfile(String(data.profile_id))
  if (!profile.ok) return { ok: true, data: null }
  const live = liveDialIn(rowToSession(data), profile.data, now)
  return { ok: true, data: live }
}

export async function listLineSessions(): Promise<StoreResult<DemoSession[]>> {
  if (demoFixtureEnabled()) return { ok: true, data: memory().sessions.filter((session) => session.dialInActive) }
  if (!configured()) return { ok: false, reason: "not_configured", error: "Demo storage isn't configured yet." }
  const { data, error } = await client().from("demo_sessions").select("*").eq("dial_in_active", true)
  if (error) return failure(error, "Couldn't load the demo line.")
  return { ok: true, data: (data ?? []).map(rowToSession) }
}

export async function getProfileBySlug(slug: string): Promise<StoreResult<DemoProfileRecord>> {
  if (demoFixtureEnabled()) {
    const found = memory().profiles.find((item) => item.slug === slug)
    return found ? { ok: true, data: found } : { ok: false, reason: "not_found", error: "That link isn't active." }
  }
  if (!configured()) return { ok: false, reason: "not_configured", error: "Demo storage isn't configured yet." }
  const { data, error } = await client().from("demo_profiles").select("*").eq("slug", slug).maybeSingle()
  if (error) return failure(error, "Couldn't load that shop.")
  const profile = data ? rowToProfile(data) : null
  return profile ? { ok: true, data: profile } : { ok: false, reason: "not_found", error: "That link isn't active." }
}

export async function listProfileCalls(profileId: string): Promise<StoreResult<StoredCall[]>> {
  if (!UUID.test(profileId)) return { ok: true, data: [] }
  if (demoFixtureEnabled()) {
    if (process.env.DEMO_FIXTURE_FAIL === "calls") return { ok: false, reason: "error", error: "Couldn't load calls." }
    const now = Date.now()
    for (const call of memory().calls) {
      if (call.profileId !== profileId || call.status !== "in_progress" || !call.startedAt) continue
      if (now - Date.parse(call.startedAt) > 60_000) call.startedAt = new Date(now - 42_000).toISOString()
    }
    return { ok: true, data: memory().calls.filter((call) => call.profileId === profileId) }
  }
  if (!configured()) return { ok: false, reason: "not_configured", error: "Demo storage isn't configured yet." }
  const { data, error } = await client()
    .from("demo_calls")
    .select("*")
    .eq("profile_id", profileId)
    .order("created_at", { ascending: false })
    .limit(30)
  if (error) return failure(error, "Couldn't load calls.")
  return { ok: true, data: (data ?? []).map(rowToCall) }
}

export async function setPaused(profileId: string, paused: boolean, actor: string): Promise<StoreResult<DemoProfileRecord>> {
  if (!UUID.test(profileId)) return { ok: false, reason: "not_found", error: "That demo doesn't exist." }
  if (demoFixtureEnabled()) {
    const found = memory().profiles.find((item) => item.id === profileId)
    if (!found) return { ok: false, reason: "not_found", error: "That demo doesn't exist." }
    found.paused = paused
    found.updatedAt = new Date().toISOString()
    return { ok: true, data: found }
  }
  if (!configured()) return { ok: false, reason: "not_configured", error: "Demo storage isn't configured yet." }
  const { data, error } = await client()
    .from("demo_profiles")
    .update({ paused, updated_at: new Date().toISOString() })
    .eq("id", profileId)
    .select("*")
    .maybeSingle()
  if (error) return failure(error, "Couldn't update Sam.")
  const record = data ? rowToProfile(data) : null
  if (!record) return { ok: false, reason: "not_found", error: "That demo doesn't exist." }
  void audit(actor, paused ? "profile.pause" : "profile.resume", profileId, null)
  return { ok: true, data: record }
}

export async function deleteProfile(id: string, actor: string): Promise<StoreResult<{ deleted: true }>> {
  if (!UUID.test(id)) return { ok: false, reason: "not_found", error: "That demo doesn't exist." }
  if (demoFixtureEnabled()) {
    const store = memory()
    const before = store.profiles.length
    store.profiles = store.profiles.filter((item) => item.id !== id)
    if (store.profiles.length === before) return { ok: false, reason: "not_found", error: "That demo doesn't exist." }
    store.sessions = store.sessions.filter((item) => item.profileId !== id)
    store.calls = store.calls.filter((item) => item.profileId !== id)
    store.access = store.access.filter((item) => item.profileId !== id)
    store.support = (store.support ?? []).filter((item) => item.profileId !== id)
    return { ok: true, data: { deleted: true } }
  }
  if (!configured()) return { ok: false, reason: "not_configured", error: "Demo storage isn't configured yet." }
  const { data, error } = await client().from("demo_profiles").delete().eq("id", id).select("id").maybeSingle()
  if (error) return failure(error, "Couldn't delete that demo.")
  if (!data) return { ok: false, reason: "not_found", error: "That demo doesn't exist." }
  void audit(actor, "profile.delete", id, null)
  return { ok: true, data: { deleted: true } }
}

export async function currentOwnerAccess(profileId: string): Promise<StoreResult<OwnerAccessRecord | null>> {
  if (demoFixtureEnabled()) {
    const rows = memory().access.filter((item) => item.profileId === profileId).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    return { ok: true, data: rows[0] ?? null }
  }
  if (!configured()) return { ok: false, reason: "not_configured", error: "Demo storage isn't configured yet." }
  const { data, error } = await client()
    .from("demo_owner_access")
    .select("*")
    .eq("profile_id", profileId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) return failure(error, "Couldn't load owner access.")
  return { ok: true, data: data ? rowToAccess(data) : null }
}

export async function issueOwnerAccess(profileId: string, actor: string): Promise<StoreResult<{ code: string; token: string; slug: string; expiresAt: string; accessId: string }>> {
  const secret = resolveOwnerSecret()
  if (!secret) return { ok: false, reason: "not_configured", error: "Owner sign-in isn't configured yet." }
  const current = await getProfile(profileId)
  if (!current.ok) return current
  const code = createPasscode()
  const token = createInviteToken()
  const codeHash = hashPasscode(code, secret)
  const tokenHash = hashInviteToken(token)
  const expiresAt = new Date(Date.now() + OWNER_ACCESS_MS).toISOString()
  const slug = current.data.slug || shopSlug(current.data.profile.businessName)
  if (demoFixtureEnabled()) {
    const store = memory()
    const found = store.profiles.find((item) => item.id === profileId)
    if (!found) return { ok: false, reason: "not_found", error: "That demo doesn't exist." }
    if (!found.slug) found.slug = slug
    const now = new Date().toISOString()
    for (const row of store.access) {
      if (row.profileId === profileId && !row.revokedAt) row.revokedAt = now
    }
    const access: OwnerAccessRecord = {
      id: randomUUID(),
      profileId,
      codeHash,
      tokenHash,
      expiresAt,
      revokedAt: null,
      createdAt: now,
      createdBy: actor,
      firstSeenAt: null,
    }
    store.access.unshift(access)
    return { ok: true, data: { code, token, slug: found.slug, expiresAt, accessId: access.id } }
  }
  if (!configured()) return { ok: false, reason: "not_configured", error: "Demo storage isn't configured yet." }
  const supabase = client()
  if (!current.data.slug) {
    const saved = await supabase.from("demo_profiles").update({ slug }).eq("id", profileId).is("slug", null)
    if (saved.error) return failure(saved.error, "Couldn't create the owner link.")
  }
  const revoked = await supabase
    .from("demo_owner_access")
    .update({ revoked_at: new Date().toISOString() })
    .eq("profile_id", profileId)
    .is("revoked_at", null)
  if (revoked.error) return failure(revoked.error, "Couldn't replace the old code.")
  const { data, error } = await supabase
    .from("demo_owner_access")
    .insert({ profile_id: profileId, code_hash: codeHash, token_hash: tokenHash, expires_at: expiresAt, created_by: actor })
    .select("*")
    .single()
  if (error) return failure(error, "Couldn't create owner access.")
  void audit(actor, "owner.access.create", profileId, { expires_at: expiresAt })
  const resolved = current.data.slug || slug
  return { ok: true, data: { code, token, slug: resolved, expiresAt, accessId: String(data.id) } }
}

export async function accessByTokenHash(tokenHash: string): Promise<StoreResult<OwnerAccessRecord | null>> {
  if (!/^[a-f0-9]{64}$/.test(tokenHash)) return { ok: true, data: null }
  if (demoFixtureEnabled()) {
    const row = memory().access.find((item) => item.tokenHash === tokenHash) ?? null
    return { ok: true, data: row }
  }
  if (!configured()) return { ok: false, reason: "not_configured", error: "Demo storage isn't configured yet." }
  const { data, error } = await client().from("demo_owner_access").select("*").eq("token_hash", tokenHash).maybeSingle()
  if (error) return failure(error, "Couldn't open that link.")
  return { ok: true, data: data ? rowToAccess(data) : null }
}

export async function saveOwnerSettings(
  id: string,
  profile: DemoProfile,
  app: OwnerAppState,
  actor: string,
  revision: string,
): Promise<StoreResult<DemoProfileRecord>> {
  if (!UUID.test(id)) return { ok: false, reason: "not_found", error: "That demo doesn't exist." }
  const current = await getProfile(id)
  if (!current.ok) return current
  if (current.data.updatedAt !== revision) return { ok: false, reason: "error", error: "The workspace changed. Refresh and try again." }
  const nextApp = { ...app, doneLeadIds: current.data.ownerApp.doneLeadIds }
  if (demoFixtureEnabled()) {
    const found = memory().profiles.find((item) => item.id === id)
    if (!found) return { ok: false, reason: "not_found", error: "That demo doesn't exist." }
    found.profile = profile
    found.ownerApp = nextApp
    found.updatedAt = new Date().toISOString()
    return { ok: true, data: found }
  }
  if (!configured()) return { ok: false, reason: "not_configured", error: "Demo storage isn't configured yet." }
  const { data, error } = await client()
    .from("demo_profiles")
    .update({ ...profileToRow(profile, actor, false), owner_app: nextApp })
    .eq("id", id)
    .eq("updated_at", current.data.updatedAt)
    .select("*")
    .maybeSingle()
  if (error) return failure(error, "Couldn't save that.")
  const record = data ? rowToProfile(data) : null
  if (!record) return { ok: false, reason: "error", error: "The workspace changed. Refresh and try again." }
  void audit(actor, "owner.settings", id, null)
  return { ok: true, data: record }
}

export async function setLeadDone(id: string, leadId: string, done: boolean, actor: string): Promise<StoreResult<OwnerAppState>> {
  if (!UUID.test(id)) return { ok: false, reason: "not_found", error: "That demo doesn't exist." }
  const current = await getProfile(id)
  if (!current.ok) return current
  const next = withLeadDone(current.data.ownerApp, leadId, done)
  if (!next) return { ok: false, reason: "error", error: "That message isn't on this list." }
  if (demoFixtureEnabled()) {
    const found = memory().profiles.find((item) => item.id === id)
    if (!found) return { ok: false, reason: "not_found", error: "That demo doesn't exist." }
    found.ownerApp = next
    return { ok: true, data: next }
  }
  if (!configured()) return { ok: false, reason: "not_configured", error: "Demo storage isn't configured yet." }
  const { data, error } = await client().from("demo_profiles")
    .update({ owner_app: next, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("updated_at", current.data.updatedAt)
    .select("id")
    .maybeSingle()
  if (error) return failure(error, "Couldn't update that.")
  if (!data) return { ok: false, reason: "error", error: "The workspace changed. Refresh and try again." }
  void audit(actor, done ? "owner.lead.done" : "owner.lead.open", id, null)
  return { ok: true, data: next }
}

export async function revokeOwnerAccess(profileId: string, actor: string): Promise<StoreResult<{ revoked: true }>> {
  if (demoFixtureEnabled()) {
    const now = new Date().toISOString()
    for (const row of memory().access) {
      if (row.profileId === profileId && !row.revokedAt) row.revokedAt = now
    }
    return { ok: true, data: { revoked: true } }
  }
  if (!configured()) return { ok: false, reason: "not_configured", error: "Demo storage isn't configured yet." }
  const { error } = await client()
    .from("demo_owner_access")
    .update({ revoked_at: new Date().toISOString() })
    .eq("profile_id", profileId)
    .is("revoked_at", null)
  if (error) return failure(error, "Couldn't turn off that link.")
  void audit(actor, "owner.access.revoke", profileId, null)
  return { ok: true, data: { revoked: true } }
}

export async function markOwnerFirstSeen(accessId: string): Promise<StoreResult<{ first: boolean }>> {
  if (demoFixtureEnabled()) {
    const row = memory().access.find((item) => item.id === accessId)
    if (!row) return { ok: false, reason: "not_found", error: "This link isn't active." }
    if (row.firstSeenAt) return { ok: true, data: { first: false } }
    row.firstSeenAt = new Date().toISOString()
    return { ok: true, data: { first: true } }
  }
  if (!configured()) return { ok: false, reason: "not_configured", error: "Demo storage isn't configured yet." }
  const now = new Date().toISOString()
  const { data, error } = await client()
    .from("demo_owner_access")
    .update({ first_seen_at: now })
    .eq("id", accessId)
    .is("first_seen_at", null)
    .select("id")
    .maybeSingle()
  if (error) return failure(error, "Couldn't save that.")
  return { ok: true, data: { first: Boolean(data) } }
}

export async function countSupportMessages(profileId: string, now: number) {
  const since = new Date(now - 60 * 60 * 1000).toISOString()
  if (demoFixtureEnabled()) {
    return (memory().support ?? []).filter((item) => item.profileId === profileId && item.createdAt >= since).length
  }
  if (!configured()) return 0
  const { count, error } = await client()
    .from("demo_support_messages")
    .select("id", { count: "exact", head: true })
    .eq("profile_id", profileId)
    .gte("created_at", since)
  if (error) return SUPPORT_HOURLY_LIMIT
  return count ?? 0
}

export async function insertSupportMessage(input: { profileId: string; slug: string; message: string }): Promise<StoreResult<{ id: string }>> {
  const message = input.message.trim()
  if (!message || message.length > 1000) return { ok: false, reason: "error", error: "Keep the note under 1000 characters." }
  if (demoFixtureEnabled()) {
    const row: SupportMessage = {
      id: randomUUID(),
      profileId: input.profileId,
      slug: input.slug,
      message,
      createdAt: new Date().toISOString(),
    }
    const store = memory()
    store.support = store.support ?? []
    store.support.unshift(row)
    return { ok: true, data: { id: row.id } }
  }
  if (!configured()) return { ok: false, reason: "not_configured", error: "Demo storage isn't configured yet." }
  const { data, error } = await client()
    .from("demo_support_messages")
    .insert({ profile_id: input.profileId, slug: input.slug, message })
    .select("id")
    .single()
  if (error) return failure(error, "Couldn't send that note.")
  return { ok: true, data: { id: String(data.id) } }
}

export async function listSupportMessages(profileId: string): Promise<StoreResult<SupportMessage[]>> {
  if (demoFixtureEnabled()) {
    const rows = (memory().support ?? []).filter((item) => item.profileId === profileId)
    return { ok: true, data: rows }
  }
  if (!configured()) return { ok: false, reason: "not_configured", error: "Demo storage isn't configured yet." }
  const { data, error } = await client()
    .from("demo_support_messages")
    .select("*")
    .eq("profile_id", profileId)
    .order("created_at", { ascending: false })
    .limit(20)
  if (error) return failure(error, "Couldn't load notes.")
  return {
    ok: true,
    data: (data ?? []).map((row) => ({
      id: String(row.id),
      profileId: String(row.profile_id),
      slug: String(row.slug),
      message: String(row.message),
      createdAt: String(row.created_at),
    })),
  }
}

export async function ownerFailureTimes(slug: string, ipHash: string, now: number): Promise<number[]> {
  const since = now - 15 * 60 * 1000
  if (demoFixtureEnabled()) {
    return memory().attempts.filter((item) => item.slug === slug && item.ipHash === ipHash && item.at >= since).map((item) => item.at)
  }
  if (!configured()) return []
  const { data, error } = await client()
    .from("demo_owner_attempts")
    .select("created_at")
    .eq("slug", slug)
    .eq("ip_hash", ipHash)
    .gte("created_at", new Date(since).toISOString())
  if (error) return []
  return (data ?? []).map((row) => Date.parse(String(row.created_at))).filter((at) => Number.isFinite(at))
}

export async function recordOwnerFailure(slug: string, ipHash: string) {
  const at = Date.now()
  if (demoFixtureEnabled()) {
    memory().attempts.push({ slug, ipHash, at })
    return
  }
  if (!configured()) return
  const { error } = await client().from("demo_owner_attempts").insert({ slug, ip_hash: ipHash })
  if (error) console.error("[demo] owner attempt", error.message)
}

export async function auditOwner(actor: string, action: string, profileId: string | null, detail: Record<string, unknown> | null) {
  await audit(actor, action, profileId, detail)
}

async function audit(actor: string, action: string, profileId: string | null, detail: Record<string, unknown> | null) {
  if (demoFixtureEnabled() || !configured()) return
  const { error } = await client().from("demo_audit_log").insert({
    actor,
    action,
    profile_id: profileId,
    detail,
  })
  if (error) console.error("[demo] audit", error.message)
}

function profileToRow(profile: DemoProfile, actor: string, insert: boolean, slug?: string) {
  return {
    ...(insert ? { created_by: actor, slug: slug ?? shopSlug(profile.businessName), paused: false } : {}),
    updated_at: new Date().toISOString(),
    status: profile.status,
    business_name: profile.businessName,
    spoken_name: profile.spokenName || null,
    owner_first_name: profile.ownerFirstName,
    trade: profile.trade,
    industry: profile.industry,
    city: profile.city,
    website_url: profile.websiteUrl || null,
    timezone: profile.timezone,
    hours: profile.hours,
    services: profile.services,
    service_area: profile.serviceArea,
    collects: profile.collects,
    collect_custom: profile.collectCustom,
    notes: profile.notes,
    greeting_tail: profile.greetingTail,
    pricing_policy: profile.pricingPolicy,
    voice_id: profile.voiceId,
    personality: profile.personality,
    faqs: profile.faqs,
    sample_callers: profile.sampleCallers,
    brand_color: profile.brandColor,
    avg_job_value_cents: profile.avgJobValueCents,
    missed_calls_per_week: profile.missedCallsPerWeek,
    close_rate_pct: profile.closeRatePct,
    config_version: 1,
  }
}

function rowToProfile(row: Record<string, unknown>): DemoProfileRecord | null {
  const validated = validateDemoProfile({
    businessName: row.business_name,
    spokenName: row.spoken_name ?? "",
    ownerFirstName: row.owner_first_name ?? "",
    trade: row.trade ?? "",
    industry: row.industry,
    city: row.city ?? "",
    websiteUrl: row.website_url ?? "",
    timezone: row.timezone,
    hours: row.hours,
    services: row.services ?? [],
    serviceArea: row.service_area ?? [],
    collects: row.collects ?? undefined,
    collectCustom: row.collect_custom ?? "",
    notes: row.notes ?? "",
    pricingPolicy: row.pricing_policy,
    brandColor: row.brand_color,
    greetingTail: row.greeting_tail ?? "",
    voiceId: row.voice_id,
    personality: row.personality,
    faqs: row.faqs ?? [],
    sampleCallers: row.sample_callers ?? [],
    avgJobValueCents: row.avg_job_value_cents,
    missedCallsPerWeek: row.missed_calls_per_week,
    closeRatePct: row.close_rate_pct,
    status: row.status,
  })
  if (!validated.success) return null
  return {
    id: String(row.id),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    lastUsedAt: row.last_used_at ? String(row.last_used_at) : null,
    createdBy: String(row.created_by ?? ""),
    slug: typeof row.slug === "string" && row.slug ? row.slug : null,
    paused: Boolean(row.paused),
    ownerApp: parseOwnerApp(row.owner_app),
    profile: validated.profile,
  }
}

function rowToAccess(row: Record<string, unknown>): OwnerAccessRecord {
  return {
    id: String(row.id),
    profileId: String(row.profile_id),
    codeHash: String(row.code_hash ?? ""),
    tokenHash: typeof row.token_hash === "string" && row.token_hash ? row.token_hash : null,
    expiresAt: String(row.expires_at),
    revokedAt: row.revoked_at ? String(row.revoked_at) : null,
    createdAt: String(row.created_at),
    createdBy: String(row.created_by ?? ""),
    firstSeenAt: row.first_seen_at ? String(row.first_seen_at) : null,
  }
}

function rowToSession(row: Record<string, unknown>): DemoSession {
  return {
    id: String(row.id),
    profileId: String(row.profile_id),
    startedAt: String(row.started_at),
    endedAt: row.ended_at ? String(row.ended_at) : null,
    dialInActive: Boolean(row.dial_in_active),
    dialInExpiresAt: row.dial_in_expires_at ? String(row.dial_in_expires_at) : null,
    createdBy: String(row.created_by ?? ""),
  }
}

function rowToCall(row: Record<string, unknown>): StoredCall {
  return {
    id: String(row.id),
    retellCallId: row.retell_call_id ? String(row.retell_call_id) : null,
    profileId: row.profile_id ? String(row.profile_id) : null,
    sessionId: row.session_id ? String(row.session_id) : null,
    demoCallId: String(row.id),
    mode: row.mode === "inbound" ? "inbound" : "web",
    status: String(row.status ?? "ended"),
    callerLast4: row.caller_last4 ? String(row.caller_last4) : null,
    summary: row.summary ? String(row.summary) : null,
    transcript: Array.isArray(row.transcript) ? (row.transcript as StoredCall["transcript"]) : [],
    extracted: Array.isArray(row.extracted) ? (row.extracted as StoredCall["extracted"]) : [],
    durationMs: typeof row.duration_ms === "number" ? row.duration_ms : null,
    costCents: typeof row.cost_cents === "number" ? row.cost_cents : null,
    disconnectionReason: row.disconnection_reason ? String(row.disconnection_reason) : null,
    startedAt: row.started_at ? String(row.started_at) : null,
    endedAt: row.ended_at ? String(row.ended_at) : null,
  }
}

/** Administrator feeds use stored activity only. No generated callers or owner credentials. */
export async function consoleActivity(kind: "calls" | "requests", profile: string | null, page: number) {
  const size = 25
  const start = (page - 1) * size
  if (demoFixtureEnabled()) {
    if (process.env.DEMO_FIXTURE_FAIL === "calls") throw new Error("Fixture activity unavailable")
    const matches = (row: { profileId: string | null }) => !profile || row.profileId === profile
    const slice = <T,>(rows: T[]) => rows.slice(start,start + size + 1)
    return {
      calls: kind === "calls" ? slice(memory().calls.filter(matches).sort((a,b) => (b.startedAt ?? "").localeCompare(a.startedAt ?? ""))) : [],
      requests: kind === "requests" ? slice(memory().support.filter(matches)) : [],
    }
  }
  const db = client()
  if (kind === "calls") {
    let query = db.from("demo_calls").select("*").order("created_at",{ascending:false}).order("id",{ascending:false})
    if (profile) query = query.eq("profile_id",profile)
    const { data,error } = await query.range(start,start+size)
    if (error) throw new Error("Demo calls unavailable")
    return { calls: data.map(rowToCall), requests: [] }
  }
  let query = db.from("demo_support_messages").select("id,profile_id,created_at,message").order("created_at",{ascending:false}).order("id",{ascending:false})
  if (profile) query = query.eq("profile_id",profile)
  const {data,error} = await query.range(start,start+size)
  if (error) throw new Error("Support messages unavailable")
  return { calls: [], requests: data.map(row=>({id:String(row.id),profileId:String(row.profile_id),createdAt:String(row.created_at),message:String(row.message)})) }
}

export async function consoleInvitations() {
  if (demoFixtureEnabled()) return memory().access.filter(a=>!a.revokedAt).map(a=>({profile_id:a.profileId,expires_at:a.expiresAt,first_seen_at:a.firstSeenAt}))
  const {data,error}=await client().from("demo_owner_access").select("profile_id,expires_at,first_seen_at").is("revoked_at",null)
  return error ? null : data
}
