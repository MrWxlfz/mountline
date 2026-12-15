"use server"

import { createHash } from "node:crypto"
import { headers } from "next/headers"
import nodemailer from "nodemailer"
import { site } from "@/content/site"
import { createAdminClient } from "@/lib/supabase/admin"
import { handleSamRequest } from "@/lib/leads/sam-request"

const marker = "sam_form_limit"

// A unique primary key per slot makes concurrent inserts compete in Postgres.
// Completed, non-billable markers stay outside both demo call quotas. Only
// these markers can expire here. Real calls and their Retell IDs are untouched.
async function reserve(key: string, limit: number) {
  const db = createAdminClient()
  const table = "receptionist_demo_calls"
  const cutoff = new Date(Date.now() - 3600_000).toISOString()
  const { error } = await db.from(table).delete().eq("disconnection_reason", marker)
    .is("retell_call_id", null).lte("created_at", cutoff)
  if (error) throw error

  for (let slot = 0; slot < limit; slot++) {
    const id = createHash("sha256").update(`${key}:${slot}`).digest("hex").slice(0, 32)
    const { error } = await db.from(table).insert({
      id, visitor_hash: key, ended_at: new Date().toISOString(),
      outcome: "provider_error", disconnection_reason: marker,
    })
    if (!error) return true
    if (error.code !== "23505") throw error
  }
  return false
}

export async function submitSamRequest(data: FormData) {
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
