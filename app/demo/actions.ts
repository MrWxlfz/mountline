"use server"

import { isolatedRuntime } from "@/lib/auth/isolation"
import { demoFixtureEnabled } from "@/lib/demo/fixture-mode"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { asDemoAdmin } from "@/lib/auth/admin"
import { composeBusinessBrief, shopGreeting } from "@/lib/demo/brief"
import { demoWebCallRequest, eventsWebhookUrl } from "@/lib/demo/call-request"
import { buildDemoBrief } from "@/lib/demo/prompt"
import { createDemoWebCall, demoRetellConfig, stopDemoWebCall } from "@/lib/demo/retell"
import { maskSpokenNumbers } from "@/lib/demo/phones"
import { validateDemoProfile, type DemoProfile } from "@/lib/demo/schema"
import {
  archiveProfile,
  attachRetellCall,
  createProfile,
  deleteProfile,
  duplicateProfile,
  finishStoredCall,
  getProfile,
  insertWebCall,
  issueOwnerAccess,
  openSession,
  resetProfile,
  revokeOwnerAccess,
  setDialIn,
  setPaused,
  updateProfile,
} from "@/lib/demo/store"
import { RetellError } from "@/lib/receptionist/retell"

export type DemoActionFailure = { ok: false; error: string; fieldErrors?: Record<string, string> }

async function actor() {
  const admin = await asDemoAdmin()
  if (!admin.ok) return { ok: false as const, error: admin.error }
  return { ok: true as const, userId: admin.userId }
}

function invalid(result: { errors: string[]; fieldErrors: Record<string, string> }): DemoActionFailure {
  return { ok: false, error: result.errors[0] ?? "Check the form.", fieldErrors: result.fieldErrors }
}

export async function createDemo(input: unknown) {
  const admin = await actor()
  if (!admin.ok) return admin
  const validated = validateDemoProfile(input)
  if (!validated.success) return invalid(validated)
  const created = await createProfile(validated.profile, admin.userId)
  if (!created.ok) return { ok: false as const, error: created.error }
  redirect(`/demo/${created.data.id}`)
}

export async function saveDemo(id: string, input: unknown): Promise<{ ok: true; profile: DemoProfile } | DemoActionFailure> {
  const admin = await actor()
  if (!admin.ok) return admin
  const validated = validateDemoProfile(input)
  if (!validated.success) return invalid(validated)
  const saved = await updateProfile(id, validated.profile, admin.userId)
  if (!saved.ok) return { ok: false, error: saved.error }
  revalidatePath(`/demo/${id}`)
  revalidatePath(`/demo/${id}/owner`)
  revalidatePath("/demo")
  return { ok: true, profile: saved.data.profile }
}

export async function duplicateDemo(id: string) {
  const admin = await actor()
  if (!admin.ok) return admin
  const copy = await duplicateProfile(id, admin.userId)
  if (!copy.ok) return { ok: false as const, error: copy.error }
  redirect(`/demo/${copy.data.id}`)
}

export async function archiveDemo(id: string) {
  const admin = await actor()
  if (!admin.ok) return admin
  const archived = await archiveProfile(id, admin.userId)
  if (!archived.ok) return { ok: false as const, error: archived.error }
  revalidatePath("/demo")
  redirect("/demo")
}

export async function resetDemo(id: string) {
  const admin = await actor()
  if (!admin.ok) return admin
  const cleared = await resetProfile(id, admin.userId)
  if (!cleared.ok) return { ok: false as const, error: cleared.error }
  revalidatePath("/demo")
  redirect("/demo")
}

export async function putOnDemoLine(profileId: string) {
  const admin = await actor()
  if (!admin.ok) return admin
  if (process.env.DEMO_DIAL_IN_ENABLED !== "1") return { ok: false as const, error: "Enable demo routing before assigning the line." }
  const profile = await getProfile(profileId)
  if (!profile.ok || profile.data.profile.status === "archived") return { ok: false as const, error: "Choose a current demo before assigning the line." }
  const opened = await openSession(profileId, admin.userId)
  if (!opened.ok) return { ok: false as const, error: opened.error }
  const unpaused = await setPaused(profileId, false, admin.userId)
  if (!unpaused.ok) return { ok: false as const, error: unpaused.error }
  const updated = await setDialIn(opened.data.id, true, admin.userId)
  if (!updated.ok) return { ok: false as const, error: updated.error }
  revalidatePath("/demo")
  revalidatePath(`/demo/${profileId}`)
  return { ok: true as const }
}

export async function deleteDemo(id: string) {
  const admin = await actor()
  if (!admin.ok) return admin
  const removed = await deleteProfile(id, admin.userId)
  if (!removed.ok) return { ok: false as const, error: removed.error }
  revalidatePath("/demo")
  redirect("/demo")
}

export async function shareOwnerLink(profileId: string) {
  const admin = await actor()
  if (!admin.ok) return admin
  const record = await getProfile(profileId)
  if (!record.ok || record.data.profile.status === "archived") return {ok:false as const,error:"Select a current demo before issuing a link."}
  const issued = await issueOwnerAccess(profileId, admin.userId)
  if (!issued.ok) return { ok: false as const, error: issued.error }
  revalidatePath(`/demo/${profileId}`)
  return {
    ok: true as const,
    code: issued.data.code,
    path: `/o/${issued.data.slug}`,
    link: `${demoFixtureEnabled() || isolatedRuntime() ? "" : "https://mountline.dev"}/o/${issued.data.slug}/i/${issued.data.token}`,
    expiresAt: issued.data.expiresAt,
  }
}

export async function revokeOwnerLink(profileId: string) {
  const admin = await actor()
  if (!admin.ok) return admin
  const revoked = await revokeOwnerAccess(profileId, admin.userId)
  if (!revoked.ok) return { ok: false as const, error: revoked.error }
  revalidatePath(`/demo/${profileId}`)
  return { ok: true as const }
}

export async function activateDialIn(sessionId: string, active: boolean) {
  const admin = await actor()
  if (!admin.ok) return admin
  if (active && process.env.DEMO_DIAL_IN_ENABLED !== "1") {
    return { ok: false as const, error: "Dial-in routing is off." }
  }
  const updated = await setDialIn(sessionId, active, admin.userId)
  if (!updated.ok) return { ok: false as const, error: updated.error }
  revalidatePath("/demo")
  revalidatePath(`/demo/${updated.data.profileId}`)
  return { ok: true as const, active: updated.data.dialInActive }
}

export async function startDemoCall(profileId: string) {
  const admin = await actor()
  if (!admin.ok) return admin
  const config = demoRetellConfig()
  if (!config.ready) {
    const error = config.reason === "public_agent"
      ? "The demo portal will not use the public Sam agent."
      : "Web calls aren't configured yet. Add the demo portal agent id, then try again."
    return { ok: false as const, error, code: "not_configured" as const }
  }
  const record = await getProfile(profileId)
  if (!record.ok) return { ok: false as const, error: record.error }
  if (record.data.profile.status === "archived") return {ok:false as const,error:"Duplicate the archived demo before calling."}
  const session = await openSession(profileId, admin.userId)
  if (!session.ok) return { ok: false as const, error: session.error }
  const studio = buildDemoBrief(record.data.profile)
  const businessName = record.data.profile.spokenName || record.data.profile.businessName
  const inserted = await insertWebCall({ sessionId: session.data.id, profileId })
  if (!inserted.ok) return { ok: false as const, error: inserted.error }
  const request = demoWebCallRequest({
    agentId: config.agentId,
    brief: { ...studio, brief: composeBusinessBrief(record.data.profile), greeting: shopGreeting(businessName) },
    businessName,
    metadata: {
      demo_call_id: inserted.data.id,
      session_id: session.data.id,
      profile_id: profileId,
      source: "mountline-demo-portal",
    },
    webhookUrl: eventsWebhookUrl(),
  })
  if (!request.ok) return { ok: false as const, error: request.error }
  try {
    const ticket = await createDemoWebCall(request.body)
    await attachRetellCall(inserted.data.id, ticket.callId)
    return { ok: true as const, data: { ...ticket, demoCallId: inserted.data.id } }
  } catch (error) {
    const message = error instanceof RetellError ? error.message : "Couldn't start the call."
    return { ok: false as const, error: message }
  }
}

export async function finishDemoCall(demoCallId: string, retellCallId: string, turns: { role: string; content: string }[]) {
  const admin = await actor()
  if (!admin.ok) return admin
  const transcript = turns
    .filter((turn) => turn && typeof turn.content === "string" && turn.content.trim())
    .slice(-80)
    .map((turn) => ({
      role: turn.role === "agent" ? "agent" : "caller",
      text: maskSpokenNumbers(turn.content.trim()).slice(0, 2000),
    }))
  if (retellCallId && demoRetellConfig().ready) {
    try {
      await stopDemoWebCall(retellCallId)
    } catch (error) {
      console.error("[demo] stop", error instanceof Error ? error.message : "failed")
    }
  }
  const saved = await finishStoredCall(demoCallId, {
    summary: transcript.find((turn) => turn.role === "caller")?.text ?? null,
    transcript,
    status: "ended",
  })
  if (!saved.ok) return { ok: false as const, error: saved.error }
  return { ok: true as const }
}
