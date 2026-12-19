import "server-only"
import { after } from "next/server"
import { setTimeout as delay } from "node:timers/promises"
import nodemailer from "nodemailer"
import { customerStorage, localAcceptance } from "@/lib/console/customers"
import { site } from "@/content/site"
import { rpc } from "./runtime"

// A lost final SMTP response may mean the message was accepted. Never retry it.
function classify(error: unknown) {
  const { responseCode, code, command } = (error || {}) as {
    responseCode?: number
    code?: string
    command?: string
  }
  if (responseCode && responseCode >= 400 && responseCode < 500) return "transient"
  if (code === "EAUTH") return "configuration"
  if (responseCode && responseCode >= 500) return "failed"
  if (command === "CONN" || code === "EDNS" || code === "ECONNECTION") return "transient"
  return "unknown"
}

async function attempt(cid: string) {
  const recipient = await rpc("customer_delivery", { cid, op: "claim" })
  if (!recipient) return "skipped"
  const local = localAcceptance(),
    production = customerStorage() === "production"
  // Hosted staging permits only a separately configured test mailbox and a fixed sink.
  const sink = process.env.STAGING_NOTIFICATION_SINK
  const staged =
    !local &&
    !production &&
    sink &&
    /^[^@,\s]+@[^@,\s]+$/.test(sink) &&
    process.env.STAGING_SMTP_PASSWORD !== process.env.PURELYMAIL_SMTP_PASSWORD &&
    process.env.STAGING_SMTP_USER &&
    process.env.STAGING_SMTP_USER !== site.contact.email
  const mail = staged ? process.env.STAGING_SMTP_USER! : site.contact.email
  const password = production
    ? process.env.PURELYMAIL_SMTP_PASSWORD
    : staged
      ? process.env.STAGING_SMTP_PASSWORD
      : null
  let state = "configuration"
  if (local || password) {
    try {
      const transport = nodemailer.createTransport({
        host: local ? "127.0.0.1" : "smtp.purelymail.com",
        port: local ? 3542 : 465,
        secure: !local,
        ...(local ? { ignoreTLS: true } : { auth: { user: mail, pass: password! } }),
        connectionTimeout: 5000,
        greetingTimeout: 5000,
        socketTimeout: 10000,
      })
      const result = await transport.sendMail({
        from: mail,
        messageId: "<call-" + cid + "@mountline.dev>",
        to: local ? "sink@example.invalid" : production ? recipient : sink,
        subject: "New call in Mountline",
        text: "Sam has a new call summary. Open your Mountline workspace to review the call and any callback request.",
      })
      state = result.accepted.length ? "accepted" : "failed"
    } catch (error) {
      state = classify(error)
    }
  }
  return (await rpc("customer_delivery", { cid, op: state })) || "unknown"
}

// Retry timing is enforced in PostgreSQL even if workers overlap. Keep the webhook
// response independent of SMTP and pick up interrupted queues on subsequent traffic.
export async function deliver(cid: string) {
  const result = await attempt(cid)
  if (result !== "queued") return result
  for (const wait of [2100, 8100]) {
    await delay(wait)
    const next = await attempt(cid)
    if (next !== "queued" && next !== "skipped") return next
  }
  return "queued"
}

export function scheduleDelivery(cid?: string) {
  after(async () => {
    try {
      const pending: string[] = await rpc("customer_pending", {})
      const ids = new Set(cid ? [cid, ...pending] : pending)
      await Promise.all([...ids].map(deliver))
    } catch {
      console.error("[customer] Notification worker interrupted. Check pending and uncertain deliveries.")
    }
  })
}
