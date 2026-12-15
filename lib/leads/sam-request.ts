import { z } from "zod"
import { site } from "../../content/site.ts"
import { hashSubmitter } from "./inquiry-record.ts"

const singleLine = /^[^\r\n]*$/
const line = (max: number) => z.string().max(max).regex(singleLine).transform(value => value.trim())
const optional = (max: number) => line(max).default("")
const required = (max: number) => line(max).pipe(z.string().min(1))
const { form, contact } = site
const submission = z.object({
  name: required(100),
  business: required(100),
  trade: z.enum(form.trades),
  other: optional(80),
  phone: optional(30),
  email: required(200).pipe(z.string().email()),
  heard: z.enum(form.sources).or(z.literal("")).default(""),
  utm_source: optional(150),
  utm_medium: optional(150),
  utm_campaign: optional(150),
  landing: optional(512),
  page: optional(512),
}).refine(data => data.trade !== "Other" || data.other.length > 0)

export function acknowledgment(name: string) {
  const word = name.trim().split(/\s+/u)[0]
  const clean = /[.:/@\\]|www|https?/iu.test(word) ? "" : word.replace(/[^\p{L}'’ -]/gu, "")
  const first = Array.from(clean).slice(0, 40).join("")
  return {
    subject: "Got your request to try Sam",
    text: `Hi ${/\p{L}/u.test(first) ? first : "there"},

Thanks for asking to try Sam, the AI receptionist from Mountline. Your request came through, and we're on it. Luke will reach out soon to set up a quick walkthrough call.

Want to hear Sam in the meantime? Call (817) 482-0677. It's a demo line for a pretend heating and air company, and calls are recorded.

If this wasn't you, or you'd rather not hear from us, just reply and let us know.

Ellis, Mountline's AI assistant, working with Luke Nordin
Mountline · mountline.dev · hello@mountline.dev`,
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
  const parsed = submission.safeParse(Object.fromEntries(data))
  const { ip, secret, reserve, send } = options
  if (!parsed.success || !ip || !secret) return "error"
  const request = parsed.data
  const { name, email, business, trade, other } = request
  const visitor = hashSubmitter(`sam-ip:${ip}`, secret)
  const recipient = hashSubmitter(`sam-ack:${email.toLowerCase()}`, secret)
  if (!visitor || !recipient) return "error"

  try {
    if (!await reserve(visitor, 3)) return "error"
    await send({
      to: contact.email,
      replyTo: email,
      subject: `Sam trial request: ${business}`,
      text: [
        `Name: ${name}`, `Business: ${business}`, `Trade: ${trade === "Other" ? "Other: " + other : trade}`,
        `Phone: ${request.phone}`, `Email: ${email}`, `Heard: ${request.heard}`,
        `utm_source: ${request.utm_source}`, `utm_medium: ${request.utm_medium}`,
        `utm_campaign: ${request.utm_campaign}`, `Landing: ${request.landing}`, `Page: ${request.page}`,
        `Submitted at: ${new Date().toISOString()}`,
      ].join("\n"),
    })
  } catch {
    console.error("[sam] Request delivery failed")
    return "error"
  }

  try {
    if (await reserve(recipient, 1)) {
      await send({ to: email, replyTo: contact.email, ...acknowledgment(name) })
    }
  } catch {
    console.error("[sam] Acknowledgment delivery failed")
  }
  return "success"
}
