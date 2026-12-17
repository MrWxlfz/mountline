import "server-only"

import { createClient as createSupabaseClient } from "@supabase/supabase-js"

import { databaseCredentials } from "../auth/isolation.ts"

export function createAdminClient() {
  const credentials = databaseCredentials()
  if (!credentials) throw new Error("No database configured for this environment.")
  return createSupabaseClient(credentials.url, credentials.key)
}
