// Browser acceptance is pinned to a disposable loopback server with no external API access.
import { spawn } from "node:child_process"
import { once } from "node:events"
import { strict as assert } from "node:assert"
import { createRequire } from "node:module"
import { chromium } from "playwright-core"

const require = createRequire(import.meta.url)
const origin = "http://localhost:3495"
const server = spawn(
  process.execPath,
  [require.resolve("next/dist/bin/next"), "start", "--hostname", "localhost", "-p", "3495"],
  {
    env: {
      ...process.env,
      VERCEL: "",
      VERCEL_ENV: "development",
      NEXT_TELEMETRY_DISABLED: "1",
      DEMO_PORTAL_FIXTURE: "1",
      DEMO_FIXTURE_WORKSPACE: "1",
      DEMO_DIAL_IN_ENABLED: "1",
      RETELL_API_KEY: "",
      SUPABASE_SERVICE_ROLE_KEY: "",
      MOUNTLINE_PREVIEW_SUPABASE_SERVICE_ROLE_KEY: "",
      PURELYMAIL_SMTP_PASSWORD: "",
    },
    stdio: ["ignore", "pipe", "ignore"],
  },
)
let browser
let step = "local startup"
try {
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Startup timeout")), 30000)
    server.once("exit", () => {
      clearTimeout(timer)
      reject(new Error("Local server stopped"))
    })
    server.stdout.on("data", (chunk) => {
      if (chunk.toString().includes("Ready")) {
        clearTimeout(timer)
        resolve()
      }
    })
  })
  browser = await chromium.launch({ channel: "chrome" })
  const p = await browser.newPage({
    baseURL: origin,
    colorScheme: "dark",
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
    serviceWorkers: "block",
  })
  const failures = []
  p.on("pageerror", (e) => failures.push(e.name))
  p.setDefaultTimeout(6500)
  await p.route("**/*", (route) => {
    const url = new URL(route.request().url())
    return url.origin === origin && (route.request().method() === "GET" || url.pathname.startsWith("/demo"))
      ? route.continue()
      : route.abort()
  })
  const button = (name, root = p) => root.getByRole("button", { name, exact: true })
  const dialog = p.getByRole("dialog")
  const input = (label) => p.getByLabel(label, { exact: true })
  const text = (value) => p.getByText(value, { exact: true })
  const go = async (path) => {
    await p.goto("/demo" + path)
    await p.locator("#console-main,#workspace").waitFor()
  }
  const perform = async (name) => {
    await p.locator(".dp-menu summary").click()
    await p.getByRole("menuitem", { name, exact: true }).click()
  }
  const choose = (name) => p.getByRole("tab", { name, exact: true }).click()
  step = "directory and appearance"
  await go("")
  await button("Light").click()
  await p.locator('.mc[data-preference="light"]').waitFor()
  await button("System").click()
  await p.locator('.mc[data-preference="system"][data-dark="true"]').waitFor()
  await button("Dark").click()
  await input("Search demos").fill("unmatched")
  await text("No matches").waitFor()
  await button("Clear filters").click()
  step = "create and edit"
  await p.getByRole("link", { name: "New demo" }).click()
  await input("Business name").fill("Example Works")
  await input("Services").fill("Window cleaning")
  await button("Create demo").click()
  await p.getByRole("heading", { name: "Example Works", exact: true }).waitFor()
  const profile = new URL(p.url()).pathname.slice(5)
  await choose("Business")
  await input("City").fill("Keller, Texas")
  await button("Save").click()
  await p.getByText(/Saved to this demo/).waitFor()
  await choose("Sam")
  await button("Add an answer").click()
  await input("Question 1").fill("Do you clean upstairs windows?")
  await input("Answer 1").fill("Yes, on two-story homes.")
  await button("Save").click()
  await p.getByText(/Saved to this demo/).waitFor()
  await go(profile + "?tab=sam")
  assert.equal(await input("Answer 1").inputValue(), "Yes, on two-story homes.")
  step = "invitation rotation and revocation"
  await button("Create link").click()
  const link = p.locator(".dp-invite")
  await link.waitFor()
  const original = await link.innerText()
  assert.ok(original.startsWith(origin + "/o/"))
  await button("Rotate link").click()
  await button("Rotate link", dialog).click()
  await p.waitForFunction((old) => document.querySelector(".dp-invite")?.textContent !== old, original)
  await button("Revoke").click()
  await button("Revoke link", dialog).click()
  await button("Create link").waitFor()
  step = "shared assignment and release"
  await button("Put on demo line").click()
  await button("Put on demo line", dialog).click()
  await button("Take off the line").waitFor()
  await go("")
  await p.locator(".mc-onair h2").getByText("Example Works", { exact: true }).waitFor()
  await go(profile)
  await button("Take off the line").click()
  await button("Put on demo line").waitFor()
  step = "duplicate, archive and reset"
  await perform("Duplicate")
  await p.getByRole("heading", { name: /Example Works copy/ }).waitFor()
  await perform("Archive")
  await button("Archive", dialog).click()
  await input("Filter demos").selectOption("Archived")
  await text("Example Works copy").waitFor()
  await go(profile)
  await button("Reset this demo").click()
  await button("Reset", dialog).click()
  await input("Search demos").waitFor()
  step = "customer draft creation and archive"
  await go("/businesses")
  await input("Business name").fill("Example Works")
  await p.locator('input[name="slug"]').fill("example-works")
  await button("Save draft").click()
  await p.getByText(/Draft saved/).waitFor()
  await p.locator(".mc-activity-item").first().click()
  await button("Archive").click()
  await button("Archive draft", dialog).click()
  await text("Draft archived.").waitFor()
  step = "trial separation"
  await go("/calls?scope=trial")
  assert.equal(await p.locator(".mc-activity-item").count(), 0)
  step = "mobile inspector and read-only preview"
  await p.setViewportSize({ width: 390, height: 844 })
  await go("/calls")
  await p.locator(".mc-activity-item").nth(1).click()
  await dialog.getByRole("heading", { name: "Transcript" }).waitFor()
  await p.keyboard.press("Escape")
  await dialog.waitFor({ state: "hidden" })
  await button("Open navigation").click()
  await dialog.getByRole("link", { name: "Support requests" }).click()
  await p.locator(".mc-activity-item").first().click()
  await dialog.getByText(/after-hours line/).waitFor()
  await p.keyboard.press("Escape")
  step = "read-only client preview"
  await go("/d1111111-1111-4111-8111-111111111111/preview/calls")
  await p.locator("button.callItem").first().click()
  await dialog.waitFor()
  assert.equal(await p.locator('a[href^="tel:"],button.finishCall').count(), 0)
  assert.equal((await p.context().cookies()).filter((c) => c.name.includes("owner")).length, 0)
  assert.equal(failures.length, 0)
  console.log(
    "PASS  console lifecycle, rotation, routing, archive, customer staging draft, history isolation, mobile navigation and read-only owner preview",
  )
} catch (error) {
  // Never log DOM or action payloads that could contain a one-time invitation.
  console.error(
    "Console verification failed at",
    step,
    error.name,
    error.message.split(":")[0].slice(0, 32),
    error.stack?.match(/verify-console.mjs:\d+/)?.[0],
  )
  process.exitCode = 1
} finally {
  await browser?.close()
  if (server.exitCode === null) {
    const stopped = once(server, "exit")
    server.kill()
    await stopped
  }
}
