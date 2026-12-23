// Run after a local build. The child server uses only the repository’s in-memory demo fixtures.
// No test points at a remote URL or submits to the public inquiry, Clerk or Retell APIs.
import { spawn } from "node:child_process"
import { once } from "node:events"
import { strict as assert } from "node:assert"
import { createRequire } from "node:module"
import { chromium } from "playwright-core"
import { FIXTURE_AUTO_SLUG, FIXTURE_DENTAL_SLUG, FIXTURE_INVITE_TOKEN, FIXTURE_OWNER_CODE } from "../lib/demo/fixture-owner.ts"

const require = createRequire(import.meta.url)
const origin = "http://localhost:3492"
const owner = "/o/" + FIXTURE_DENTAL_SLUG
const other = "/o/" + FIXTURE_AUTO_SLUG
const server = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "start", "--hostname", "localhost", "-p", "3492"], {
  env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1", VERCEL: "", VERCEL_ENV: "development", DEMO_PORTAL_FIXTURE: "1" },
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
    const fixture = ownerActions && request.method() === "POST" && url.pathname.startsWith(owner)
    return url.origin === origin && (localRead || fixture) ? route.continue() : route.abort()
  })
  return p
}

async function publicPages() {
  const p = await page(1366)
  for (const path of ["/directions/unified", "/directions/unified/id", "/system", "/sample/calls/unknown", "/sample/settings"]) {
    const response = await p.goto(path)
    assert.equal(response.status(), 404, path)
  }
  for (const width of [1366, 1024, 768, 390, 320]) {
    await p.setViewportSize({ width, height: 850 })
    for (const path of ["/", "/receptionist", "/websites", "/google-business-profile", "/work", "/luke", "/contact", "/privacy", "/sample/overview", "/sample/calls/maya"]) {
      const result = await p.goto(path)
      assert.equal(result.status(), 200, path)
      await p.evaluate(() => document.fonts.ready)
      if (path === "/" || path === "/receptionist") {
        const call = p.getByRole("link", { name: "Call the demo" })
        assert.equal(await call.getAttribute("href"), "tel:+18174820677", path)
        assert.match(await p.locator(".demoNotice").innerText(), /fictional HVAC business/)
        assert.match(await p.locator(".demoNotice").innerText(), /record demo calls/)
      } else if (path === "/luke") {
        assert.equal(await p.getByRole("link", { name: "Call Sam" }).getAttribute("href"), "tel:+18174820677", path)
      } else {
        assert.equal(await p.locator('a[href^="tel:"]').count(), 0, path)
      }
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), path + " overflow at " + width)
      if (!path.startsWith("/sample")) {
        assert.equal(await p.locator(".daybreak").evaluate(el => getComputedStyle(el).colorScheme), "light", path)
      }
    }
  }
  await p.setViewportSize({ width: 390, height: 850 })
  await p.goto("/")
  assert.equal(await p.getByRole("link", { name: "Call the demo" }).getAttribute("href"), "tel:+18174820677")
  await p.goto("/receptionist")
  await p.getByRole("button", { name: "Open navigation" }).click()
  await p.getByRole("navigation", { name: "Mobile" }).waitFor()
  await p.keyboard.press("Escape")
  const dialog = p.getByRole("dialog")
  assert.equal(await p.getByRole("link", { name: "Call the demo" }).getAttribute("href"), "tel:+18174820677")
  assert.match(await p.locator(".demoNotice").innerText(), /record demo calls/)
  for (const label of ["Sam’s answer", "Caller’s reply", "See the note"]) {
    await p.getByRole("button", { name: label }).click()
  }
  await p.getByRole("link", { name: "Open call", exact: true }).click()
  await p.waitForURL("**/sample/calls/maya")
  await dialog.getByRole("button", { name: "Transcript" }).click()
  assert.match(await dialog.innerText(), /Maya/)
  await p.keyboard.press("Escape")
  await p.goto("/contact?interest=sam")
  await p.locator("#trade").selectOption({ label: "Other" })
  await p.locator("#other").waitFor()
  await p.getByRole("button", { name: "Sam, AI receptionist" }).click()
  assert.equal(await p.locator("#trade").count(), 0)
  await p.getByRole("button", { name: "Something else" }).click()
  assert.equal(await p.locator("#message").getAttribute("required"), "")
  await p.goto("/work/barber-shop")
  assert.equal(await p.locator('a[href^="tel:"]').count(), 0)
  await p.locator('a[href="#concept-info"]:visible').first().click()
  await dialog.waitFor()
  await p.keyboard.press("Escape")
  await p.close()
  console.log("Public routes, light appearance, phone disclosure, mobile navigation, sample call, form and concept controls passed")
}

async function sample() {
  const p = await page(1366)
  const unexpected = []
  p.on("request", request => {
    const path = new URL(request.url()).pathname
    if (request.method() === "POST" || /^\/(api|o|demo|_vercel)\//.test(path)) unexpected.push(path)
  })
  await p.goto("/sample/calls/maya")
  await p.getByRole("button", { name: "Transcript" }).click()
  await p.getByRole("button", { name: /Mark done · Maya/ }).click()
  await p.getByRole("button", { name: "Done", exact: true }).click()
  await p.getByRole("button", { name: /Reopen · Maya/ }).click()
  await p.getByText("No completed callbacks yet.").waitFor()
  await p.getByRole("button", { name: "All calls" }).click()
  await p.getByLabel("Search calls").fill("Z".repeat(240))
  await p.getByText("No calls match your search.").waitFor()
  await p.getByLabel("Clear search").click()
  await p.getByRole("button", { name: "Light", exact: true }).click()
  await p.reload()
  await p.locator('[data-preference="light"]').waitFor()
  await p.getByRole("button", { name: "System", exact: true }).click()
  await p.locator('[data-preference="system"][data-dark="true"]').waitFor()
  assert.equal(await p.locator('a[href^="tel:"]').count(), 0)
  assert.deepEqual(unexpected, [])
  await p.close()
  console.log("Local sample filters, search, completion, reopen, appearance and isolation passed")
}

async function owners() {
  const p = await page(390, true)
  await p.goto(owner + "/i/" + FIXTURE_INVITE_TOKEN)
  await p.getByRole("button", { name: "Open", exact: true }).waitFor()
  assert.equal((await p.context().cookies()).length, 0, "GET must not create a session")
  await p.getByRole("button", { name: "Open", exact: true }).click()
  await p.waitForURL(origin + owner)
  assert.ok((await p.context().cookies()).some(cookie => cookie.httpOnly))
  await p.goto(other)
  await p.getByLabel("Digit 1").waitFor()
  await p.close()
  const q = await page(390, true)
  await q.goto(owner)
  await q.getByLabel("Digit 1").fill(FIXTURE_OWNER_CODE)
  await q.getByRole("button", { name: "Continue", exact: true }).click()
  await q.locator(".entryDigits").waitFor({ state: "detached" })
  assert.ok((await q.context().cookies()).some(cookie => cookie.httpOnly))
  await q.goto(other)
  await q.getByLabel("Digit 1").waitFor()
  await q.close()
  console.log("Fixture invite GET, explicit exchange, passcode session and cross-business gates passed")
}

try {
  await start()
  await publicPages()
  await sample()
  await owners()
} finally {
  await browser?.close()
  if (server.exitCode === null) {
    const exited = once(server, "exit")
    server.kill()
    await exited
  }
}
