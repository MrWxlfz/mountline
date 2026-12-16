import { z } from "zod"
import { generalAcknowledgment, samAcknowledgment, site } from "../../content/site.ts"
import { hashSubmitter } from "./inquiry-record.ts"

const singleLine = /^[^\r\n]*$/
const line = (max: number) => z.string().max(max).regex(singleLine).transform(value => value.trim())
const optional = (max: number) => line(max).default("")
const required = (max: number) => line(max).pipe(z.string().min(1))
const { form, contact } = site
export const contactInterests = ["sam", "website", "google", "other"] as const
export type ContactInterest = (typeof contactInterests)[number]

const attribution = {
  utm_source: optional(150),
  utm_medium: optional(150),
  utm_campaign: optional(150),
  landing: optional(512),
  page: optional(512),
}
const submission = z.object({
  name: required(100),
  business: required(100),
  trade: z.enum(form.trades),
  other: optional(80),
  phone: optional(30),
  email: required(200).pipe(z.string().email()),
  heard: z.enum(form.sources).or(z.literal("")).default(""),
  ...attribution,
}).refine(data => data.trade !== "Other" || data.other.length > 0)

const messageText = z.string().max(2000).transform(value => value.replace(/\r/g, "").trim()).default("")

const modern = z.object({
  name: required(100),
  business: required(100),
  email: required(200).pipe(z.string().email()),
  phone: optional(30),
  interests: z.array(z.enum(contactInterests)).min(1).max(contactInterests.length),
  trade: z.enum(form.trades).or(z.literal("")).default(""),
  other: optional(80),
  message: messageText,
  heard: z.enum(form.sources).or(z.literal("")).default(""),
  ...attribution,
}).superRefine((data, ctx) => {
  if (data.interests.includes("sam") && !data.trade) {
    ctx.addIssue({ code: "custom", path: ["trade"], message: "trade" })
  }
  if (data.trade === "Other" && !data.other) {
    ctx.addIssue({ code: "custom", path: ["other"], message: "other" })
  }
  const onlyOther = data.interests.length === 1 && data.interests[0] === "other"
  if (onlyOther && data.message.length < 1) {
    ctx.addIssue({ code: "custom", path: ["message"], message: "message" })
  }
})

type Parsed =
  | { kind: "legacy"; data: z.infer<typeof submission> }
  | { kind: "contact"; data: z.infer<typeof modern> }

function parseSubmission(data: FormData): Parsed | null {
  const raw = Object.fromEntries(data)
  const interests = data.getAll("interests").flatMap(value => String(value).split(",")).map(value => value.trim()).filter(Boolean)
  if (interests.length || data.has("interests")) {
    const parsed = modern.safeParse({ ...raw, interests })
    return parsed.success ? { kind: "contact", data: parsed.data } : null
  }
  const parsed = submission.safeParse(raw)
  return parsed.success ? { kind: "legacy", data: parsed.data } : null
}

export function acknowledgment(name: string) {
  const word = name.trim().split(/\s+/u)[0]
  const clean = /[.:/@\\]|www|https?/iu.test(word) ? "" : word.replace(/[^\p{L}'’ -]/gu, "")
  const first = Array.from(clean).slice(0, 40).join("")
  const greeting = /\p{L}/u.test(first) ? first : "there"
  return {
    subject: samAcknowledgment.subject,
    text: samAcknowledgment.text.replace("{first name}", greeting),
  }
}

type Mail = { to: string; replyTo: string; subject: string; text: string }
type Options = {
  ip: string | null
  secret: string | undefined
  reserve: (key: string, limit: number) => Promise<boolean>
  send: (message: Mail) => Promise<unknown>
}

export async function handleSamRequest(data: FormData, options: Options): Promise<"success" | "error"> {
  if (!(data instanceof FormData)) return "error"
  if (data.getAll("company_website").some(Boolean)) return "success"
  const parsed = parseSubmission(data)
  const { ip, secret, reserve, send } = options
  if (!parsed || !ip || !secret) return "error"
  const request = parsed.data
  const { name, email, business } = request
  const wantsSam = parsed.kind === "legacy" || parsed.data.interests.includes("sam")
  const visitor = hashSubmitter(`sam-ip:${ip}`, secret)
  const recipient = hashSubmitter(`sam-ack:${email.toLowerCase()}`, secret)
  if (!visitor || !recipient) return "error"

  const trade = request.trade === "Other" ? "Other: " + request.other : request.trade
  const lines = [
    `Name: ${name}`,
    `Business: ${business}`,
    parsed.kind === "contact" ? `Interests: ${parsed.data.interests.join(", ")}` : null,
    trade ? `Trade: ${trade}` : null,
    parsed.kind === "contact" && parsed.data.message ? `Message: ${parsed.data.message}` : null,
    `Phone: ${request.phone}`,
    `Email: ${email}`,
    `Heard: ${request.heard}`,
    `utm_source: ${request.utm_source}`,
    `utm_medium: ${request.utm_medium}`,
    `utm_campaign: ${request.utm_campaign}`,
    `Landing: ${request.landing}`,
    `Page: ${request.page}`,
    `Submitted at: ${new Date().toISOString()}`,
  ].filter((line): line is string => Boolean(line))

  try {
    if (!await reserve(visitor, 3)) return "error"
    await send({
      to: contact.email,
      replyTo: email,
      subject: wantsSam ? `Sam trial request: ${business}` : `Note from ${business}`,
      text: lines.join("\n"),
    })
  } catch {
    console.error("[sam] Request delivery failed")
    return "error"
  }

  try {
    if (!await reserve(recipient, 1)) return "success"
    const globalKey = hashSubmitter("sam-ack-global", secret)
    if (!globalKey || !await reserve(globalKey, 10)) return "success"
    const note = wantsSam ? acknowledgment(name) : generalNote(name)
    await send({ to: email, replyTo: contact.email, ...note })
  } catch {
    console.error("[sam] Acknowledgment delivery failed")
  }
  return "success"
}

function generalNote(name: string) {
  const greeting = acknowledgment(name).text.startsWith("Hi there,") ? "there" : acknowledgment(name).text.split("\n")[0]?.replace(/^Hi /, "").replace(/,$/, "") || "there"
  return {
    subject: generalAcknowledgment.subject,
    text: generalAcknowledgment.text.replace("{first name}", greeting),
  }
}
