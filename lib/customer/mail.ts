import "server-only"
import nodemailer from "nodemailer"
import { customerStorage, localAcceptance } from "@/lib/console/customers"
import { site } from "@/content/site"
import { rpc } from "./runtime"

export async function deliver(cid: string) {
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
  let state = "failed"
  if (local || password) {
    try {
      const transport = nodemailer.createTransport({
        host: local ? "127.0.0.1" : "smtp.purelymail.com",
        port: local ? 3542 : 465,
        secure: !local,
        ...(local ? { ignoreTLS: true } : { auth: { user: mail, pass: password! } }),
        connectionTimeout: 5000,
        socketTimeout: 10000,
      })
      const result = await transport.sendMail({
        from: mail,
        to: local ? "sink@example.invalid" : production ? recipient : sink,
        subject: "New call in Mountline",
        text: "Sam has a new call summary. Open your Mountline workspace to review the call and any callback request.",
      })
      state = result.accepted.length ? "accepted" : "failed"
    } catch {
      state = "unknown"
    }
  }
  await rpc("customer_delivery", { cid, op: state })
  return state
}
