import { formatHours, type DayHours } from "./hours.ts"
import type { CollectId } from "./schema.ts"

/** Spoken on a live shop line. Names the shop, and says Sam is an AI and the call is recorded. */
export function shopGreeting(businessName: string) {
  const name = businessName.replace(/\s+/g, " ").trim() || "this shop"
  return `Hi, this is Sam, an AI receptionist for ${name}. This call is recorded.`
}

export const NEUTRAL_BUSINESS_NAME = "Mountline demo line"

export const NEUTRAL_GREETING = "Hi, this is Sam, an AI receptionist. This call is recorded."

export const NEUTRAL_BRIEF = [
  "You are Sam, an AI receptionist on the Mountline demo line. This call is recorded. You already said so.",
  "No specific business is active on this line right now.",
  "You do not book appointments, quote prices, or send texts.",
  "Take the caller's request and say the Mountline team will get the details.",
].join(" ")

export const BRIEF_CAP = 1500

const HONESTY =
  "You do not book appointments, quote prices, or send texts. Take the request and tell them the owner will follow up. If they ask, say again that you are an AI and that the call is recorded."

const collectOrder: CollectId[] = ["name", "callback", "address", "need", "urgency"]

const collectWords: Record<CollectId, string> = {
  name: "name",
  callback: "callback number",
  address: "address",
  need: "what they need",
  urgency: "how soon they need someone",
}

export type BriefSource = {
  businessName: string
  spokenName?: string
  ownerFirstName?: string
  trade?: string
  city?: string
  services?: readonly string[]
  hours?: readonly DayHours[]
  timezone?: string
  serviceArea?: readonly string[]
  collects?: readonly CollectId[]
  collectCustom?: string
  notes?: string
}

/** The {{business_brief}} value. Same fields always produce the same text, and it never grows past BRIEF_CAP. */
export function composeBusinessBrief(source: BriefSource) {
  const name = clean(source.spokenName || source.businessName)
  const owner = clean(source.ownerFirstName ?? "")
  const trade = clean(source.trade ?? "")
  const city = clean(source.city ?? "")
  const services = (source.services ?? []).map(clean).filter(Boolean)
  const area = (source.serviceArea ?? []).map(clean).filter(Boolean)
  const hours = source.hours?.length
    ? `${formatHours(source.hours)}${source.timezone ? ` Time zone: ${source.timezone}.` : ""}`
    : ""
  const collects = collectOrder.filter((item) => (source.collects ?? []).includes(item)).map((item) => collectWords[item])
  const custom = clean(source.collectCustom ?? "")
  if (custom) collects.push(custom)
  const notes = clip(stripPrices(clean(source.notes ?? "")), 600)

  const lines = [
    name ? `Business: ${name}.` : "",
    owner ? `Owner: ${owner}.` : "",
    trade ? `Trade: ${trade}.` : "",
    city ? `City: ${city}.` : "",
    hours ? `Hours: ${hours}` : "",
    services.length ? `Services: ${services.join("; ")}.` : "",
    area.length ? `Service area: ${area.join(", ")}.` : "",
    collects.length ? `Collect from the caller: ${collects.join(", ")}.` : "Collect the caller's name, callback number, and what they need.",
    notes ? `Notes: ${notes}` : "",
  ].filter(Boolean)

  let body = lines.join("\n")
  let brief = `${body}\n${HONESTY}`
  if (brief.length <= BRIEF_CAP) return brief

  const withoutNotes = lines.filter((line) => !line.startsWith("Notes:"))
  body = withoutNotes.join("\n")
  const room = BRIEF_CAP - HONESTY.length - 1
  if (notes && room - body.length > 40) {
    const noteRoom = room - body.length - "\nNotes: ".length
    body = `${body}\nNotes: ${clip(notes, noteRoom)}`
  }
  brief = `${clip(body, room)}\n${HONESTY}`
  if (brief.length <= BRIEF_CAP) return brief
  return `${clip(HONESTY, BRIEF_CAP)}`
}

function clean(value: string) {
  return stripPrices(value).replace(/\s+/g, " ").trim()
}

function stripPrices(value: string) {
  return value.replace(/\$\s?\d[\d,]*(?:\.\d+)?/g, "")
}

function clip(value: string, max: number) {
  if (value.length <= max) return value
  if (max < 1) return ""
  return value.slice(0, Math.max(0, max - 1)).trimEnd() + "…"
}
