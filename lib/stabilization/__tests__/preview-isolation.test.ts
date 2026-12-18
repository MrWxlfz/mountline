import test from "node:test"
import assert from "node:assert/strict"
import { consoleAllowlist, databaseCredentials, developmentPair, isolatedRuntime, ownerSigningKey } from "../../auth/isolation.ts"

const ordinary = {
  VERCEL_ENV: "production", VERCEL: "1", NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_live_example", CLERK_SECRET_KEY: "sk_live_example",
  NEXT_PUBLIC_SUPABASE_URL: "https://ordinary.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "ordinary",
  DEMO_OWNER_SESSION_SECRET: "ordinary owner signing",
}

test("preview builds never inherit ordinary data or signing authority, even with mis-scoped Clerk settings", () => {
  assert.equal(isolatedRuntime(ordinary), false)
  assert.equal(databaseCredentials(ordinary)?.key, "ordinary")
  assert.equal(ownerSigningKey(ordinary), "ordinary owner signing")
  for (const override of [{ VERCEL_ENV: "preview" }, { VERCEL_ENV: undefined }, { CLERK_SECRET_KEY: "sk_test_example" }, { NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_test_example" }]) {
    const env = { ...ordinary, ...override }
    assert.ok(isolatedRuntime(env))
    assert.equal(developmentPair(env), false)
    assert.equal(databaseCredentials(env), null)
    assert.equal(ownerSigningKey(env), undefined)
  }
})

test("only a complete development pair and a separate database and signing key can run isolated owner review", () => {
  const env = {
    ...ordinary, VERCEL_ENV: "preview", NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_test_example", CLERK_SECRET_KEY: "sk_test_example",
    MOUNTLINE_PREVIEW_SUPABASE_URL: "https://isolated.supabase.co", MOUNTLINE_PREVIEW_SUPABASE_SERVICE_ROLE_KEY: "preview",
    MOUNTLINE_PREVIEW_OWNER_SECRET: "separate preview signing",
  }
  assert.equal(developmentPair(env), true)
  assert.equal(databaseCredentials(env)?.key, "preview")
  assert.equal(ownerSigningKey(env), "separate preview signing")
  assert.equal(databaseCredentials({ ...env, MOUNTLINE_PREVIEW_SUPABASE_URL: "https://Ordinary.supabase.co/" }), null)
  assert.equal(databaseCredentials({ ...env, MOUNTLINE_PREVIEW_SUPABASE_SERVICE_ROLE_KEY: "ordinary" }), null)
  assert.equal(ownerSigningKey({ ...env, MOUNTLINE_PREVIEW_OWNER_SECRET: ordinary.DEMO_OWNER_SESSION_SECRET }), undefined)
})

test("staging administration needs separate explicit allowlisting, development keys and an isolated database", () => {
  const primary = { ...ordinary, MOUNTLINE_ADMIN_CLERK_USER_ID:"user_primary" }
  const isolated = { ...primary, VERCEL_ENV:"preview", NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY:"pk_test_example", CLERK_SECRET_KEY:"sk_test_example",
    MOUNTLINE_PREVIEW_SUPABASE_URL:"https://isolated.supabase.co", MOUNTLINE_PREVIEW_SUPABASE_SERVICE_ROLE_KEY:"preview" }
  const staged = { ...isolated, MOUNTLINE_STAGING_ADMIN_CLERK_USER_ID:"user_staged" }
  assert.equal(consoleAllowlist(primary),"user_primary")
  assert.equal(consoleAllowlist(isolated),null)
  assert.equal(consoleAllowlist(staged),"user_staged")
  assert.equal(consoleAllowlist({...staged, MOUNTLINE_STAGING_ADMIN_CLERK_USER_ID:"user_primary"}),null)
  assert.equal(consoleAllowlist({...staged, MOUNTLINE_PREVIEW_SUPABASE_URL:primary.NEXT_PUBLIC_SUPABASE_URL}),null)
  assert.equal(consoleAllowlist({...staged, CLERK_SECRET_KEY:primary.CLERK_SECRET_KEY}),null)
  assert.equal(consoleAllowlist({...staged, VERCEL_ENV:"production"}),null)
})
