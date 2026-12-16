import { z } from "zod"
import { personalityIds } from "../receptionist/studio/personalities.ts"
import { dayIds } from "./hours.ts"
import { demoVoiceIds, validateDemoProfile, type DemoProfile } from "./schema.ts"

export const afterHoursModes = ["take_message", "say_closed"] as const
export type AfterHoursMode = (typeof afterHoursModes)[number]

export type OwnerAppState = {
  afterHours: AfterHoursMode
  transferNumber: string
  notifyEmail: string
  notifySummaries: boolean
  doneLeadIds: string[]
}

const LEAD_ID = /^[A-Za-z0-9_-]{1,80}$/

export function emptyOwnerApp(): OwnerAppState {
  return {
    afterHours: "take_message",
    transferNumber: "",
    notifyEmail: "",
    notifySummaries: false,
    doneLeadIds: [],
  }
}

export function parseOwnerApp(value: unknown): OwnerAppState {
  const base = emptyOwnerApp()
  if (!value || typeof value !== "object") return base
  const record = value as Record<string, unknown>
  const afterHours = afterHoursModes.find((mode) => mode === record.afterHours) ?? base.afterHours
  const transferNumber = digitsOnly(record.transferNumber, 15)
  const notifyEmail = typeof record.notifyEmail === "string" ? record.notifyEmail.trim().slice(0, 120) : ""
  const notifySummaries = record.notifySummaries === true && emailOk(notifyEmail)
  const doneLeadIds = Array.isArray(record.doneLeadIds)
    ? record.doneLeadIds.filter((item): item is string => typeof item === "string" && LEAD_ID.test(item)).slice(0, 40)
    : []
  return { afterHours, transferNumber, notifyEmail: emailOk(notifyEmail) ? notifyEmail : "", notifySummaries, doneLeadIds }
}

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/)

const patchSchema = z
  .object({
    greetingTail: z.string().max(400),
    spokenName: z.string().max(160),
    hours: z
      .array(
        z
          .object({
            day: z.enum(dayIds),
            closed: z.boolean(),
            open: time,
            close: time,
          })
          .strict(),
      )
      .length(7),
    faqs: z.array(z.object({ q: z.string().max(320), a: z.string().max(800) }).strict()).max(12),
    services: z.array(z.string().max(160)).max(12),
    personality: z.enum(personalityIds),
    voiceId: z.enum(demoVoiceIds),
    afterHours: z.enum(afterHoursModes),
    transferNumber: z.string().max(32),
    notifyEmail: z.string().max(160),
    notifySummaries: z.boolean(),
  })
  .strict()

export type OwnerSettingsPatch = z.infer<typeof patchSchema>

/** Allowlisted fields only. Everything else on the profile stays as the admin left it. */
export function applyOwnerSettings(
  current: DemoProfile,
  input: unknown,
): { ok: true; profile: DemoProfile; app: OwnerAppState } | { ok: false; error: string } {
  const parsed = patchSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: "Check the receptionist fields and try again." }
  const patch = parsed.data
  if (/\$\s?\d/.test(JSON.stringify(patch))) return { ok: false, error: "Leave prices out of what Sam says." }
  const transferNumber = digitsOnly(patch.transferNumber, 15)
  if (patch.transferNumber.trim() && transferNumber.length < 10) {
    return { ok: false, error: "Use a 10-digit desk number, or leave it blank." }
  }
  const notifyEmail = patch.notifyEmail.trim()
  if (notifyEmail && !emailOk(notifyEmail)) return { ok: false, error: "That email doesn't look right." }
  if (patch.notifySummaries && !emailOk(notifyEmail)) {
    return { ok: false, error: "Add an email if you want call summaries." }
  }
  const next = validateDemoProfile({
    ...current,
    greetingTail: patch.greetingTail,
    spokenName: patch.spokenName,
    hours: patch.hours,
    faqs: patch.faqs,
    services: patch.services.filter((item) => item.trim()),
    personality: patch.personality,
    voiceId: patch.voiceId,
  })
  if (!next.success) return { ok: false, error: next.errors[0] ?? "Check the receptionist fields and try again." }
  return {
    ok: true,
    profile: next.profile,
    app: {
      afterHours: patch.afterHours,
      transferNumber,
      notifyEmail: emailOk(notifyEmail) ? notifyEmail : "",
      notifySummaries: patch.notifySummaries && emailOk(notifyEmail),
      doneLeadIds: [],
    },
  }
}

export function withLeadDone(app: OwnerAppState, leadId: string, done: boolean): OwnerAppState | null {
  if (!LEAD_ID.test(leadId)) return null
  const ids = app.doneLeadIds.filter((id) => id !== leadId)
  if (done) ids.unshift(leadId)
  return { ...app, doneLeadIds: ids.slice(0, 40) }
}

function digitsOnly(value: unknown, max: number) {
  if (typeof value !== "string") return ""
  return value.replace(/\D/g, "").slice(0, max)
}

function emailOk(value: string) {
  return value.length > 0 && value.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}
