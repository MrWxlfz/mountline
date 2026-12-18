/** Preview identity is never authority to use the ordinary service role, even by email. */
type Environment = Record<string, string | undefined>

export function isolatedRuntime(env: Environment = process.env) {
  return env.VERCEL_ENV === "preview" || Boolean(env.VERCEL && env.VERCEL_ENV !== "production")
    || Boolean(env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.startsWith("pk_test_") || env.CLERK_SECRET_KEY?.startsWith("sk_test_"))
}

export function developmentPair(env: Environment = process.env) {
  return Boolean(env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.startsWith("pk_test_") && env.CLERK_SECRET_KEY?.startsWith("sk_test_"))
}

export function databaseCredentials(env: Environment = process.env) {
  const isolated = isolatedRuntime(env)
  const url = isolated ? env.MOUNTLINE_PREVIEW_SUPABASE_URL : env.NEXT_PUBLIC_SUPABASE_URL
  const key = isolated ? env.MOUNTLINE_PREVIEW_SUPABASE_SERVICE_ROLE_KEY : env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  if (isolated) {
    try {
      const target = new URL(url)
      if (!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(target.origin) || key === env.SUPABASE_SERVICE_ROLE_KEY) return null
      if (env.NEXT_PUBLIC_SUPABASE_URL && target.origin === new URL(env.NEXT_PUBLIC_SUPABASE_URL).origin) return null
    } catch { return null }
  }
  return { url, key }
}

export function ownerSigningKey(env: Environment = process.env) {
  if (!isolatedRuntime(env)) return env.DEMO_OWNER_SESSION_SECRET?.trim()
  const key = env.MOUNTLINE_PREVIEW_OWNER_SECRET?.trim()
  return key && key !== env.DEMO_OWNER_SESSION_SECRET?.trim() && databaseCredentials(env) ? key : undefined
}

/** Clerk binding and active admin membership are still required by decideDemoAdmin. */
export function consoleAllowlist(env: Environment = process.env) {
  const primary = env.MOUNTLINE_ADMIN_CLERK_USER_ID?.trim()
  if (!isolatedRuntime(env)) return primary || null
  const staging = env.MOUNTLINE_STAGING_ADMIN_CLERK_USER_ID?.trim()
  if (env.VERCEL_ENV === "production" || !developmentPair(env) || !databaseCredentials(env)) return null
  return staging && staging !== primary && /^user_[A-Za-z0-9]+$/.test(staging) ? staging : null
}
