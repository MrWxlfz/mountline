import { isolatedRuntime } from "@/lib/auth/isolation"
import { demoFixtureEnabled } from "@/lib/demo/fixture-mode"
import "server-only"

import nodemailer from "nodemailer"
import { site } from "@/content/site"

/** Uses the same Purelymail mailbox as the public contact form. Missing password still leaves the note stored. */
export async function emailOwnerSupport(input: { shop: string; slug: string; message: string }) {
  if (isolatedRuntime() || demoFixtureEnabled()) return { sent: false as const }
  const password = process.env.PURELYMAIL_SMTP_PASSWORD
  if (!password) return { sent: false as const }
  const mailbox = site.contact.email
  const transport = nodemailer.createTransport({
    host: "smtp.purelymail.com",
    port: 465,
    secure: true,
    auth: { user: mailbox, pass: password },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  })
  await transport.sendMail({
    from: mailbox,
    to: mailbox,
    subject: `Owner note · ${input.shop}`,
    text: `${input.shop}\nhttps://mountline.dev/o/${input.slug}\n\n${input.message}`,
  })
  return { sent: true as const }
}
