import "server-only"

import { randomUUID } from "node:crypto"
import { databaseCredentials, isolatedRuntime } from "@/lib/auth/isolation"
import { demoFixtureEnabled } from "@/lib/demo/fixture-mode"
import { createClient } from "@supabase/supabase-js"
import { createAdminClient } from "@/lib/supabase/admin"
import { z } from "zod"

export type Customer = {
  id: string
  slug: string
  business_name: string
  timezone: string
  version: number
  lifecycle: "draft" | "trial" | "production" | "suspended" | "archived"
  activated_at?: string | null
  trial_end: string | null
  allowance_seconds: number | null
  configuration?: {
    saved: number | null
    verified: number | null
    deployment: string
    line: string | null
    access: string
  }
}
export const draftInput = z
  .object({
    id: z.string().uuid().nullable(),
    version: z.number().int().positive().nullable(),
    archive: z.boolean(),
    name: z.string().trim().min(2).max(120),
    slug: z
      .string()
      .trim()
      .min(2)
      .max(64)
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
    timezone: z.string().refine((tz) => Intl.supportedValuesOf("timeZone").includes(tz) || tz === "UTC"),
  })
  .strict()
  .refine((row) => (row.id ? !!row.version : !row.archive && !row.version))

export function localAcceptance() {
  return demoFixtureEnabled() && process.env.MOUNTLINE_LOCAL_ACCEPTANCE === "1"
}
export function customerDb() {
  if (localAcceptance()) return createClient("http://127.0.0.1:3541", "local-acceptance-only")
  if (!customerEnabled()) throw new Error("Customer storage unavailable")
  return createAdminClient()
}
export function customerEnabled() {
  return ["production", "staging"].includes(customerStorage())
}
export function customerStorage() {
  if (localAcceptance()) return "staging"
  if (
    process.env.VERCEL_ENV === "production" &&
    !isolatedRuntime() &&
    databaseCredentials() &&
    process.env.MOUNTLINE_CUSTOMERS === "1"
  )
    return "production"
  if (demoFixtureEnabled()) return "local"
  if (
    process.env.VERCEL_ENV !== "production" &&
    isolatedRuntime() &&
    databaseCredentials() &&
    process.env.MOUNTLINE_STAGING_CUSTOMERS === "1"
  )
    return "staging"
  return "offline"
}

function localDrafts() {
  const store = globalThis as typeof globalThis & { __consoleDrafts?: Customer[] }
  return (store.__consoleDrafts ??= [])
}

/** Call only after requireDemoAdmin. This repository never resolves sales slugs or sessions. */
export async function customerDirectory(): Promise<Customer[]> {
  const mode = customerStorage()
  if (mode === "local") return structuredClone(localDrafts())
  if (!customerEnabled()) return []
  const { data, error } = await customerDb()
    .from("workspaces")
    .select(
      `id,slug,business_name,timezone,version,lifecycle,trial_end,activated_at,allowance_seconds,
      workspace_settings(revision),workspace_lines(phone,deployment,verified_revision),
      workspace_access(expires_at,revoked_at,audience)`,
    )
    .order("business_name")
    .order("revision", { referencedTable: "workspace_settings", ascending: false })
    .limit(1, { referencedTable: "workspace_settings" })
    .order("created_at", { referencedTable: "workspace_access", ascending: false })
    .limit(1, { referencedTable: "workspace_access" })
  if (error) throw new Error("Customer directory unavailable")
  return data.map(({ workspace_settings, workspace_lines, workspace_access, ...row }) => {
    const grant = workspace_access[0]
    const line = workspace_lines.length === 1 ? workspace_lines[0] : null
    const saved = workspace_settings[0]?.revision ?? null
    const verified = line?.verified_revision ?? null
    const access = !grant
      ? "No grant"
      : grant.revoked_at
        ? "Revoked"
        : Date.parse(grant.expires_at) <= Date.now()
          ? "Expired"
          : grant.audience !== row.lifecycle
            ? "Inactive"
            : grant.expires_at === "infinity"
              ? "Password set · access active"
              : "Granted until " +
                new Date(grant.expires_at).toLocaleDateString("en-US", { timeZone: row.timezone })
    return {
      ...row,
      configuration: {
        saved,
        verified,
        access,
        line: line?.phone ?? null,
        deployment:
          workspace_lines.length > 1
            ? "Review multiple lines"
            : !line
              ? "No line assigned"
              : line.deployment === "verified" && verified !== saved
                ? "Newer settings pending"
                : line.deployment,
      },
    }
  }) as Customer[]
}

export async function saveDraft(actor: string, input: unknown) {
  const parsed = draftInput.safeParse(input)
  if (!parsed.success)
    return "Enter a business name, time zone and a lowercase address using letters, numbers and single hyphens."
  const mode = customerStorage()
  if (mode === "offline") return "Connect an isolated customer database first."
  const { id, version, name, slug, timezone, archive } = parsed.data
  const conflict = "That address is taken. Choose a different workspace address."
  const stale = "This draft changed or has a line attached. Refresh and review the business before trying again."
  if (mode === "local") {
    const rows = localDrafts()
    if (rows.some((row) => row.id !== id && row.slug === slug)) return conflict
    const row = rows.find((r) => r.id === id)
    if (id && (!row || row.version !== version || row.lifecycle !== "draft")) return stale
    const draft: Customer = {
      id: id ?? randomUUID(),
      version: (version ?? 0) + 1,
      business_name: name,
      slug,
      timezone,
      lifecycle: archive ? "archived" : "draft",
      trial_end: null,
      allowance_seconds: null,
    }
    if (row) Object.assign(row, draft)
    else rows.unshift(draft)
    return null
  }
  const { error } = await customerDb().rpc("save_workspace_draft", {
    p_actor: actor,
    p_name: name,
    p_slug: slug,
    p_timezone: timezone,
    p_id: id,
    p_version: version,
    p_archive: archive,
  })
  if (!error) return null
  return error.code === "23505"
    ? conflict
    : error.code === "P0001"
      ? stale
      : "Couldn’t confirm the save. Refresh the directory before retrying."
}

export type Audience = "trial" | "production"
export async function customerActivity(
  workspace: Customer,
  audience: Audience,
  kind: "requests" | "calls",
  before: string | null,
  page: number,
) {
  if (!customerEnabled() || !z.string().uuid().safeParse(workspace.id).success)
    throw new Error("Customer storage unavailable")
  const db = customerDb()
  if (kind === "requests") {
    const { data, error } = await db
      .from("workspace_support")
      .select("id,message,created_at")
      .eq("workspace_id", workspace.id)
      .eq("audience", audience)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range((page - 1) * 25, page * 25)
    if (error) throw new Error("Could not load requests")
    return {
      requests: data.map((row) => ({
        id: String(row.id),
        createdAt: String(row.created_at),
        message: String(row.message),
        profileId: workspace.id,
      })),
      calls: [],
    }
  }
  if (before && !z.string().uuid().safeParse(before).success) throw new Error("Invalid cursor")
  const { data, error } = await db.rpc("workspace_call_page", {
    p_workspace: workspace.id,
    p_audience: audience,
    p_before: before,
    p_size: 26,
  })
  if (error || !Array.isArray(data)) throw new Error("Customer calls unavailable")
  const rowSchema = z.object({
    workspace_id: z.literal(workspace.id),
    audience: z.literal(audience),
    id: z.string().uuid(),
    started_at: z.string(),
    duration_ms: z.number().nullable(),
    caller_last4: z.string().nullable(),
    summary: z.string().nullable(),
    outcome: z.string().nullable(),
    callback_state: z.string(),
    transcript: z.array(z.object({ role: z.string(), text: z.string() })),
  })
  return {
    requests: [],
    calls: z
      .array(rowSchema)
      .parse(data)
      .map((row) => ({
        id: row.id,
        profileId: workspace.id,
        startedAt: row.started_at,
        durationMs: row.duration_ms,
        callerLast4: row.caller_last4,
        transcript: row.transcript,
        summary: row.summary,
        status: row.outcome ?? "No outcome",
        mode: "Phone",
        extracted: [{ label: "Callback", value: row.callback_state }],
      })),
  }
}
