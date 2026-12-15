import { buildStudioReceptionist, type PostCallField } from "../receptionist/studio/prompt.ts"
import { formatHours } from "./hours.ts"
import type { DemoProfile } from "./schema.ts"
import type { StudioConfig } from "../receptionist/studio/schema.ts"

const CAPABILITIES = ["faq", "intake", "messages", "callback", "after_hours", "urgent"] as const
const BRIEF_LIMIT = 12_000

export type DemoBrief = {
  brief: string
  greeting: string
  keywords: string[]
  fields: PostCallField[]
}

const honesty = [
  "You do not book appointments, quote prices, or send texts.",
  "You take the caller's request and tell them the owner will get the details.",
  "If they ask for a price, a confirmed time, or a text, say the owner will follow up. Do not invent a price or say something is booked.",
  "The opening line already said you are an AI and that the call is recorded. If they ask, say that again in plain words.",
].join(" ")

export function buildDemoBrief(profile: DemoProfile): DemoBrief {
  const greeting = profile.greeting
  try {
    const generated = buildStudioReceptionist(toStudioConfig(profile, greeting))
    return {
      brief: clip(generated.prompt),
      greeting,
      keywords: generated.boostedKeywords.slice(0, 20),
      fields: generated.postCallFields,
    }
  } catch {
    return {
      brief: clip(`${honesty}\n\nBusiness: ${profile.spokenName || profile.businessName}. ${profile.city}. ${formatHours(profile.hours)} Time zone: ${profile.timezone}.`),
      greeting,
      keywords: [profile.businessName, "Sam"].slice(0, 20),
      fields: [],
    }
  }
}

function toStudioConfig(profile: DemoProfile, greeting: string): StudioConfig {
  const spoken = profile.spokenName || profile.businessName
  const services = profile.services.length ? `Services: ${profile.services.join("; ")}.` : ""
  const area = profile.serviceArea.length ? `Service area: ${profile.serviceArea.join(", ")}.` : ""
  const faqs = profile.faqs.length
    ? profile.faqs.map((item) => `Q: ${item.q}\nA: ${item.a}`).join("\n")
    : ""
  return {
    version: 1,
    businessName: spoken,
    industry: profile.industry,
    location: profile.city,
    description: clipText(`${services} ${area}`.trim(), 600),
    hours: clipText(`${formatHours(profile.hours)} Time zone: ${profile.timezone}.`, 300),
    context: clipText([`Pricing policy: ${profile.pricingPolicy}`, faqs ? `Answers you can give:\n${faqs}` : ""].filter(Boolean).join("\n\n"), 5000),
    instructions: clipText(honesty, 2000),
    capabilities: [...CAPABILITIES],
    personality: profile.personality,
    receptionistName: "Sam",
    voiceId: profile.voiceId,
    mode: "live",
    firstMessage: clipText(greeting, 300),
  }
}

function clip(value: string) {
  return value.length <= BRIEF_LIMIT ? value : `${value.slice(0, BRIEF_LIMIT - 24)}\n[brief truncated]\n`
}

function clipText(value: string, max: number) {
  return value.length <= max ? value : value.slice(0, max)
}
