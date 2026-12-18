// Run after a local build. The child server uses only the repository’s in-memory demo fixtures.
// No test points at a remote URL or submits to the public inquiry, Clerk or Retell APIs.
import { spawn } from "node:child_process"
import { once } from "node:events"
import { strict as assert } from "node:assert"
import { createRequire } from "node:module"
import { chromium } from "playwright-core"
import { FIXTURE_AUTO_SLUG, FIXTURE_DENTAL_SLUG, FIXTURE_OWNER_CODE } from "../lib/demo/fixture-owner.ts"

const require = createRequire(import.meta.url)
const origin = "http://localhost:3493"
const owner = "/o/" + FIXTURE_DENTAL_SLUG
const localAdmin = "/demo/d1111111-1111-4111-8111-111111111111"
const other = "/o/" + FIXTURE_AUTO_SLUG
const server = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "start", "--hostname", "localhost", "-p", "3493"], {
  env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1", VERCEL: "", VERCEL_ENV: "development", DEMO_PORTAL_FIXTURE: "1", DEMO_FIXTURE_WORKSPACE: "1", DEMO_DIAL_IN_ENABLED: "1" },
  stdio: ["ignore", "pipe", "inherit"],
})
let browser

async function start() {
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Local server never started")), 30000)
    server.on("exit", () => { clearTimeout(timer); reject(new Error("Local server exited")) })
    server.stdout.on("data", data => {
      if (data.toString().includes("Ready")) { clearTimeout(timer); resolve() }
    })
  })
  browser = await chromium.launch({ channel: "chrome" })
}

async function page(width, ownerActions = false) {
  const p = await browser.newPage({
    baseURL: origin, viewport: { width, height: 890 },
    reducedMotion: "reduce", colorScheme: "dark", serviceWorkers: "block",
  })
  p.setDefaultTimeout(8000)
  await p.route("**/*", route => {
    const request = route.request()
    const url = new URL(request.url())
    const localRead = ["GET", "HEAD"].includes(request.method()) && !url.pathname.startsWith("/_vercel/")
    const fixture = ownerActions && request.method() === "POST" && (url.pathname.startsWith(owner) || url.pathname === localAdmin)
    return url.origin === origin && (localRead || fixture) ? route.continue() : route.abort()
  })
  return p
}

async function workspace() {
  const p = await page(1440, true)
  const errors = []
  p.on("pageerror", error => errors.push(error.message))
  const goto = suffix => p.goto(owner + suffix)
  const button = (name, root = p) => root.getByRole("button", { name, exact: true })
  const save = async () => {
    await button("Save").click()
    await p.getByText("Saved.", { exact: true }).waitFor()
  }
  const response = await p.request.get(origin + owner + "/live")
  assert.equal(response.status(), 401)
  await goto("")
  await p.getByLabel("Digit 1").fill(FIXTURE_OWNER_CODE)
  await button("Continue").click()
  await button("Skip").click()
  await p.locator(".welcomePanel").waitFor()
  const cookie = (await p.context().cookies()).find(c => c.name === "ml_owner")
  assert.ok(cookie?.httpOnly && cookie.secure && cookie.path === owner)
  assert.equal((await p.request.get(origin + owner + "/live")).status(), 200)
  assert.equal((await p.request.get(origin + other + "/live")).status(), 401)
  await p.goto(other + "/calls")
  await p.getByLabel("Digit 1").waitFor()
  assert.equal(await p.locator(".callItem").count(), 0)
  await goto("/calls")
  const calls = p.locator(".callItem")
  const pane = p.locator(".readingPane")
  await calls.first().waitFor()
  assert.equal(await p.locator('a[href^="tel:"]').count(), 0)
  assert.match(await pane.innerText(), /Elena Vasquez/)
  await button("Transcript", pane).click()
  await pane.getByText(/chipped a front tooth at lunch/).waitFor()
  await calls.first().focus()
  await p.keyboard.press("ArrowDown")
  assert.ok(await calls.nth(1).evaluate(item => item === document.activeElement))
  await p.keyboard.press("Enter")
  await pane.getByText("Theo Brooks", { exact: true }).waitFor()
  await p.getByLabel("Search calls").fill("price")
  await pane.getByText("Lauren Price", { exact: true }).waitFor()
  assert.equal(await calls.count(), 1)
  await button("Clear search").click()
  await p.locator(".callFilters button").nth(1).click()
  assert.equal(await calls.count(), 2)
  await button("Mark done · Elena Vasquez", pane).click()
  await button("Undo").waitFor()
  await p.reload()
  await button("Done", p.locator(".callFilters")).click()
  await calls.filter({ hasText: "Elena Vasquez" }).waitFor()
  await button("Reopen · Elena Vasquez", pane).click()
  await button("Undo").waitFor()
  await p.reload()
  await button("Mark done · Elena Vasquez", pane).waitFor()
  await calls.filter({ hasText: "Maya Chen" }).click()
  await pane.getByText("Example", { exact: true }).waitFor()
  assert.equal(await pane.locator(".finishCall, a[href^='tel:']").count(), 0)
  await goto("/calls/d1111111-1111-4111-8111-111111111125")
  await pane.getByText("Lauren Price", { exact: true }).waitFor()
  await goto("/calls?state=empty")
  await p.getByText("No calls yet.").waitFor()
  assert.equal(await calls.count(), 0)
  await goto("?state=error")
  await p.getByText("Couldn't load calls.").waitFor()
  await goto("/settings")
  const modes = p.locator(".preferenceMode")
  await button("Light", modes).click()
  await p.locator('.uApp[data-dark="false"]').waitFor()
  await p.reload()
  await p.locator('.uApp[data-preference="light"]').waitFor()
  await button("System", modes).click()
  await p.locator('.uApp[data-dark="true"]').waitFor()
  await p.getByLabel("Email address").fill("workspace@example.com")
  await p.getByRole("switch").click()
  await save()
  await p.reload()
  assert.equal(await p.getByLabel("Email address").inputValue(), "workspace@example.com")
  await goto("/receptionist")
  await p.getByRole("switch").click()
  await button("Pause Sam", p.getByRole("dialog")).click()
  await p.getByText("Sam is paused", { exact: true }).waitFor()
  await p.reload()
  await p.getByRole("switch").click()
  await p.getByText("Sam is answering", { exact: true }).waitFor()
  await goto("/receptionist/greeting")
  const greeting = p.locator("#greeting")
  await greeting.fill("Thanks for calling Keller Family Dental. How can I help today?")
  await save()
  await p.reload()
  assert.match(await greeting.inputValue(), /help today/)
  await goto("/settings/help")
  await p.getByLabel("Message Mountline").fill("Local fixture support check")
  await button("Send").click()
  await p.locator(".sent-notes").getByText("Local fixture support check").waitFor()
  await p.setViewportSize({ width: 390, height: 844 })
  await goto("/calls")
  await calls.first().click()
  const dialog = p.getByRole("dialog")
  await button("Transcript", dialog).click()
  await dialog.getByText(/chipped a front tooth at lunch/).waitFor()
  await p.keyboard.press("Escape")
  await dialog.waitFor({ state: "detached" })
  await calls.first().click()
  await p.goBack()
  await dialog.waitFor({ state: "detached" })
  await goto("/settings")
  await button("Sign out").click()
  await button("Sign out", p.getByRole("dialog")).click()
  await p.getByLabel("Digit 1").waitFor()
  assert.equal((await p.request.get(origin + owner + "/live")).status(), 401)
  await p.getByLabel("Digit 1").fill(FIXTURE_OWNER_CODE)
  await button("Continue").click()
  await p.locator(".clientPreferences").waitFor()
  const admin = await page(1440, true)
  await admin.goto(localAdmin)
  await button("Revoke", admin).click()
  await button("Revoke link", admin).click()
  await button("Create link", admin).waitFor()
  assert.equal((await p.request.get(origin + owner + "/live")).status(), 401)
  await goto("/calls")
  await p.getByLabel("Digit 1").waitFor()
  assert.equal(await p.locator(".callItem").count(), 0)
  await admin.close()
  assert.deepEqual(errors, [])
  console.log("Owner session, tenant gates, search, filters, callbacks, details, settings, support, appearance, sign-out and revocation passed")
}

try {
  await start()
  await workspace()
} finally {
  await browser?.close()
  if (server.exitCode === null) {
    const exited = once(server, "exit")
    server.kill()
    await exited
  }
}
