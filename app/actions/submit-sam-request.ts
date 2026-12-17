"use server"

import { isolatedRuntime } from "@/lib/auth/isolation"
import { demoFixtureEnabled } from "@/lib/demo/fixture-mode"
import { headers } from "next/headers"
import nodemailer from "nodemailer"
import { site } from "@/content/site"
import { createAdminClient } from "@/lib/supabase/admin"
import { handleSamRequest } from "@/lib/leads/sam-request"

async function reserve(key: string, limit: number) {
  const { data, error } = await createAdminClient().rpc("reserve_sam_request", {
    p_key_hash: key,
    p_limit: limit,
  })
  if (error) throw error
  return data === true
}

export async function submitSamRequest(data: FormData) {
  if (isolatedRuntime() || demoFixtureEnabled()) return "error" as const
  const request = await headers()
  const ip = request.get("x-real-ip") || request.get("x-forwarded-for")?.split(",")[0]?.trim() || null
  const password = process.env.PURELYMAIL_SMTP_PASSWORD
  const mailbox = site.contact.email
  const transport = nodemailer.createTransport({
    host: "smtp.purelymail.com", port: 465, secure: true,
    auth: { user: mailbox, pass: password },
    connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 15_000,
  })

  return handleSamRequest(data, {
    ip,
    secret: password ? process.env.INQUIRY_HASH_SECRET : undefined,
    reserve,
    send: message => transport.sendMail({ from: mailbox, ...message }),
  })
}
