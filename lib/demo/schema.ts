import { z } from "zod"
import { calculatorDefaults } from "./calculator.ts"
import { AI_RECORDING_DISCLOSURE, greetingKeepsDisclosure, lockedGreeting } from "./disclosure.ts"
import { dayIds, dayLabels, defaultHours, type DayHours } from "./hours.ts"
import { industryIds } from "../receptionist/studio/industries.ts"
import { personalityIds } from "../receptionist/studio/personalities.ts"

const clean = (value: string) => value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim()

const text = (max: number, label: string, min = 0) =>
  z
    .string()
    .max(max * 2)
    .transform(clean)
    .pipe(
      min > 0
        ? z.string().min(min, `Add the ${label.toLowerCase()}`).max(max, `${label} is too long`)
        : z.string().max(max, `${label} is too long`),
    )

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use a time like 08:00")

export const demoVoiceIds = ["11labs-Grace", "11labs-Adrian", "retell-Cimo"] as const
export const demoVoices = [
  { id: "11labs-Grace", label: "Grace" },
  { id: "11labs-Adrian", label: "Adrian" },
  { id: "retell-Cimo", label: "Cimo" },
] as const

export const urgencyLevels = ["routine", "soon", "urgent"] as const
export type Urgency = (typeof urgencyLevels)[number]

export const collectIds = ["name", "callback", "address", "need", "urgency"] as const
export type CollectId = (typeof collectIds)[number]

export const collectLabels: Record<CollectId, string> = {
  name: "Name",
  callback: "Callback number",
  address: "Address",
  need: "What they need",
  urgency: "Urgency",
}

export const defaultCollects: CollectId[] = ["name", "callback", "need", "urgency"]

export const demoTimezones = [
  "America/Chicago",
  "America/New_York",
  "America/Denver",
  "America/Phoenix",
  "America/Los_Angeles",
] as const

export const DEFAULT_PRICING_POLICY = "Never quote prices. Take the request and send the owner the details."

const dayHoursSchema = z
  .object({
    day: z.enum(dayIds),
    closed: z.boolean(),
    open: time,
    close: time,
  })
  .strict()
  .superRefine((value, ctx) => {
    if (!value.closed && value.open >= value.close) {
      ctx.addIssue({ code: "custom", message: `${dayLabels[value.day]} closes before it opens.`, path: ["close"] })
    }
  })

const faqSchema = z
  .object({
    q: text(160, "Question", 1),
    a: text(400, "Answer", 1),
  })
  .strict()

const callerSchema = z
  .object({
    name: text(60, "Caller name", 1),
    issue: text(160, "Issue", 1),
    urgency: z.enum(urgencyLevels),
    outcome: text(160, "Outcome", 1),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (/\bbooked\b|\btexted\b|sent a text|\$\s?\d/i.test(value.outcome)) {
      ctx.addIssue({
        code: "custom",
        path: ["outcome"],
        message: "Sample outcomes can't say Sam booked, texted, or quoted a price.",
      })
    }
  })

export const demoProfileSchema = z
  .object({
    businessName: text(80, "Business name", 2),
    spokenName: text(80, "Spoken name"),
    industry: z.enum(industryIds, { errorMap: () => ({ message: "Pick a business type" }) }),
    city: text(80, "City", 2),
    websiteUrl: z
      .string()
      .max(300)
      .transform(clean)
      .pipe(z.string().max(200))
      .refine((value) => value === "" || /^https?:\/\/[^\s@]+$/i.test(value), "Use a normal website address"),
    timezone: z.enum(demoTimezones),
    hours: z.array(dayHoursSchema).superRefine((list, ctx) => {
      if (list.length !== 7 || new Set(list.map((item) => item.day)).size !== 7) {
        ctx.addIssue({ code: "custom", message: "Set hours for each day of the week." })
      }
      for (const day of dayIds) {
        if (!list.some((item) => item.day === day)) {
          ctx.addIssue({ code: "custom", message: `Add hours for ${dayLabels[day]}.` })
        }
      }
    }),
    ownerFirstName: z.preprocess((value) => (typeof value === "string" ? value : ""), text(40, "Owner first name")),
    trade: z.preprocess((value) => (typeof value === "string" ? value : ""), text(60, "Trade")),
    services: z.array(text(80, "Service", 1)).max(12, "Keep the service list to 12"),
    serviceArea: z.array(text(80, "Area", 1)).max(8, "Keep the service area to 8 places"),
    collects: z.preprocess(
      (value) => (Array.isArray(value) ? value : defaultCollects),
      z
        .array(z.enum(collectIds))
        .max(5)
        .transform((list) => collectIds.filter((item) => list.includes(item))),
    ),
    collectCustom: z.preprocess((value) => (typeof value === "string" ? value : ""), text(80, "Custom item")),
    notes: z.preprocess((value) => (typeof value === "string" ? value : ""), text(600, "Notes")),
    pricingPolicy: text(200, "Pricing policy", 1),
    brandColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Use a color like #1F4B99"),
    greetingTail: text(200, "Greeting"),
    voiceId: z.enum(demoVoiceIds, { errorMap: () => ({ message: "Pick a voice" }) }),
    personality: z.enum(personalityIds),
    faqs: z.array(faqSchema).max(12, "Twelve answers is the limit"),
    sampleCallers: z.array(callerSchema).max(6, "Six sample callers is the limit"),
    avgJobValueCents: z.coerce.number().int().min(0).max(10_000_000),
    missedCallsPerWeek: z.coerce.number().int().min(0).max(500),
    closeRatePct: z.coerce.number().int().min(0).max(100),
    status: z.enum(["draft", "ready", "archived"]),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (value.status === "ready" && value.sampleCallers.length < 3) {
      ctx.addIssue({ code: "custom", path: ["sampleCallers"], message: "Add at least 3 sample callers before this demo is ready." })
    }
    if (!greetingKeepsDisclosure(lockedGreeting(value.greetingTail))) {
      ctx.addIssue({ code: "custom", path: ["greetingTail"], message: "The AI and recording disclosure can't be removed." })
    }
    if (/\$\s?\d/.test(value.notes) || /\$\s?\d/.test(value.collectCustom)) {
      ctx.addIssue({ code: "custom", path: ["notes"], message: "Leave prices out of the notes." })
    }
  })

export type DemoProfileInput = z.infer<typeof demoProfileSchema>
export type DemoProfile = DemoProfileInput & { greeting: string }

export type DemoValidation =
  | { success: true; profile: DemoProfile }
  | { success: false; errors: string[]; fieldErrors: Record<string, string> }

function withoutGreeting(input: unknown) {
  if (!input || typeof input !== "object") return { input, greeting: undefined as string | undefined }
  const record = { ...(input as Record<string, unknown>) }
  const greeting = typeof record.greeting === "string" ? record.greeting : undefined
  delete record.greeting
  if (greeting && typeof record.greetingTail !== "string") {
    record.greetingTail = greeting.startsWith(AI_RECORDING_DISCLOSURE)
      ? greeting.slice(AI_RECORDING_DISCLOSURE.length).trim()
      : greeting
  }
  return { input: record, greeting }
}

export function validateDemoProfile(input: unknown): DemoValidation {
  const prepared = withoutGreeting(input)
  if (prepared.greeting !== undefined && !prepared.greeting.startsWith(AI_RECORDING_DISCLOSURE)) {
    return {
      success: false,
      errors: ["The AI and recording disclosure can't be removed."],
      fieldErrors: { greeting: "The AI and recording disclosure can't be removed." },
    }
  }
  const result = demoProfileSchema.safeParse(prepared.input)
  if (!result.success) {
    const fieldErrors: Record<string, string> = {}
    for (const issue of result.error.issues) {
      const key = issue.path.map(String).join(".") || "form"
      if (!fieldErrors[key]) fieldErrors[key] = issue.message
    }
    return { success: false, errors: [...new Set(result.error.issues.map((issue) => issue.message))], fieldErrors }
  }
  const greeting = lockedGreeting(result.data.greetingTail)
  if (!greetingKeepsDisclosure(greeting)) {
    return {
      success: false,
      errors: ["The AI and recording disclosure can't be removed."],
      fieldErrors: { greetingTail: "The AI and recording disclosure can't be removed." },
    }
  }
  const hours = normalizeHours(result.data.hours)
  return { success: true, profile: { ...result.data, hours, greeting } }
}

function normalizeHours(hours: DemoProfileInput["hours"]): DayHours[] {
  return dayIds.map((day) => hours.find((item) => item.day === day) ?? { day, closed: true, open: "08:00", close: "17:00" })
}

export function defaultGreetingTail(name: string) {
  return `Thanks for calling ${name}. What can I help with?`
}

export function newDemoDraft(partial: { businessName?: string; industry?: DemoProfileInput["industry"]; city?: string } = {}): DemoProfile {
  const industry = partial.industry ?? "dental"
  const money = calculatorDefaults(industry)
  const businessName = partial.businessName?.trim() || "New demo"
  const validated = validateDemoProfile({
    businessName,
    spokenName: "",
    industry,
    city: partial.city?.trim() || "Keller",
    websiteUrl: "",
    timezone: "America/Chicago",
    hours: defaultHours(),
    ownerFirstName: "",
    trade: "",
    services: [],
    serviceArea: [],
    collects: defaultCollects,
    collectCustom: "",
    notes: "",
    pricingPolicy: DEFAULT_PRICING_POLICY,
    brandColor: "#1F4B99",
    greetingTail: defaultGreetingTail(businessName),
    voiceId: "11labs-Grace",
    personality: "warm",
    faqs: [],
    sampleCallers: [],
    ...money,
    status: "draft",
  })
  if (!validated.success) throw new Error(validated.errors.join(" "))
  return validated.profile
}
