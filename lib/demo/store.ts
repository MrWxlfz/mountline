import "server-only"

import { randomUUID } from "node:crypto"
import { createAdminClient } from "@/lib/supabase/admin"
import { liveDialIn, sessionAfterArchive } from "./dial-in.ts"
import { reduceDemoCall, type DemoCallEvent, type DemoCallSnapshot } from "./events.ts"
import {
  FIXTURE_DENTAL_ID,
  FIXTURE_DENTAL_SESSION,
  fixtureLiveCall,
  fixtureProfiles,
  fixtureSession,
  type DemoProfileRecord,
} from "./fixture.ts"
import { demoFixtureEnabled } from "./fixture-mode.ts"
import { validateDemoProfile, type DemoProfile } from "./schema.ts"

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

type Memory = { profiles: DemoProfileRecord[]; sessions: DemoSession[]; calls: StoredCall[] }

function memory(): Memory {
  const holder = globalThis as typeof globalThis & { __mountlineDemoFixture?: Memory }
  if (!holder.__mountlineDemoFixture) {
    const dental = fixtureProfiles.find((item) => item.id === FIXTURE_DENTAL_ID)!
    const live = fixtureLiveCall(dental.profile)
    holder.__mountlineDemoFixture = {
      profiles: structuredClone(fixtureProfiles),
      sessions: fixtureProfiles.map((item) => fixtureSession(item.id)),
      calls: [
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
  }
  return holder.__mountlineDemoFixture
}

function configured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY)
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
    const record: DemoProfileRecord = { id: randomUUID(), createdAt: now, updatedAt: now, lastUsedAt: null, createdBy: actor, profile }
    memory().profiles.unshift(record)
    return { ok: true, data: record }
  }
  if (!configured()) return { ok: false, reason: "not_configured", error: "Demo storage isn't configured yet." }
  const { data, error } = await client().from("demo_profiles").insert(profileToRow(profile, actor, true)).select("*").single()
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
  const expires = active ? new Date(Date.now() + 60 * 60 * 1000).toISOString() : null
  if (demoFixtureEnabled()) {
    const store = memory()
    if (active) {
      for (const session of store.sessions) session.dialInActive = false
    }
    const session = store.sessions.find((item) => item.id === sessionId && !item.endedAt)
    if (!session) return { ok: false, reason: "not_found", error: "That session doesn't exist." }
    session.dialInActive = active
    session.dialInExpiresAt = expires
    return { ok: true, data: session }
  }
  if (!configured()) return { ok: false, reason: "not_configured", error: "Demo storage isn't configured yet." }
  const supabase = client()
  if (active) {
    await supabase.from("demo_sessions").update({ dial_in_active: false, dial_in_expires_at: null }).eq("dial_in_active", true)
  }
  const { data, error } = await supabase
    .from("demo_sessions")
    .update({ dial_in_active: active, dial_in_expires_at: expires })
    .eq("id", sessionId)
    .is("ended_at", null)
    .select("*")
    .maybeSingle()
  if (error) return failure(error, "Couldn't update dial-in.")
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

function profileToRow(profile: DemoProfile, actor: string, insert: boolean) {
  return {
    ...(insert ? { created_by: actor } : {}),
    updated_at: new Date().toISOString(),
    status: profile.status,
    business_name: profile.businessName,
    spoken_name: profile.spokenName || null,
    industry: profile.industry,
    city: profile.city,
    website_url: profile.websiteUrl || null,
    timezone: profile.timezone,
    hours: profile.hours,
    services: profile.services,
    service_area: profile.serviceArea,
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
    industry: row.industry,
    city: row.city ?? "",
    websiteUrl: row.website_url ?? "",
    timezone: row.timezone,
    hours: row.hours,
    services: row.services ?? [],
    serviceArea: row.service_area ?? [],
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
    profile: validated.profile,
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
