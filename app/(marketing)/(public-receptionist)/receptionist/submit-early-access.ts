"use server"

import nodemailer from "nodemailer"
import { z } from "zod"

const mailbox = "hello@mountline.dev"
const singleLine = /^[^\r\n]*$/
const submission = z.object({
  name: z.string().trim().min(1).max(100).regex(singleLine),
  business: z.string().trim().min(1).max(100).regex(singleLine),
  email: z.string().trim().max(200).email(),
  phone: z.string().trim().max(30).regex(singleLine),
  message: z.string().trim().max(2000),
})

export async function submitEarlyAccess(formData: FormData): Promise<"success" | "error"> {
  if (!(formData instanceof FormData)) return "error"
  if (formData.getAll("company_website").some(Boolean)) return "success"

  const parsed = submission.safeParse({
    name: formData.get("name"),
    business: formData.get("business"),
    email: formData.get("email"),
    phone: formData.get("phone") ?? "",
    message: formData.get("message") ?? "",
  })
  const password = process.env.PURELYMAIL_SMTP_PASSWORD
  if (!parsed.success || !password) return "error"

  const { name, business, email, phone, message } = parsed.data
  try {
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
      replyTo: email,
      subject: `Receptionist early access: ${business}`,
      text: [
        `Name: ${name}`,
        `Business name: ${business}`,
        `Email: ${email}`,
        `Phone: ${phone}`,
        `Submitted at: ${new Date().toISOString()}`,
        "",
        "What happens to your calls after hours right now?",
        message,
      ].join("\n"),
    })
    return "success"
  } catch {
    return "error"
  }
}
