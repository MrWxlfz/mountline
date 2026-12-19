// Browser acceptance is pinned to a disposable loopback server with no external API access.
import { spawn } from "node:child_process"
import { once } from "node:events"
import { strict as assert } from "node:assert"
import { createRequire } from "node:module"
import { chromium } from "playwright-core"

const require = createRequire(import.meta.url)
const origin = "http://localhost:3540"
import { fixture } from "./release-fixture.mjs"
import { signRetellWebhook } from "../lib/demo/webhook.ts"
const local = await fixture()
const server = spawn(
  process.execPath,
  [require.resolve("next/dist/bin/next"), "start", "--hostname", "localhost", "-p", "3540"],
  {
    env: {
      ...process.env,
      VERCEL: "",
      MOUNTLINE_LOCAL_ACCEPTANCE: "1",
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
  const base = "/demo/businesses"
  const btn = (name, page = p) => page.getByRole("button", { name, exact: true })
  const field = (name) => p.getByLabel(name, { exact: true })
  const captures = process.env.MOUNTLINE_CAPTURES
  async function take(key, page = p) {
    if (!captures) return
    await page.evaluate(() => window.scrollTo(0, 0))
    for (const width of [1440, 1280, 768, 390])
      for (const mode of ["dark", "light"]) {
        await page.setViewportSize({ width, height: width === 390 ? 844 : 900 })
        await page.emulateMedia({ colorScheme: mode })
        await page.evaluate(() => document.fonts.ready)
        await page.waitForTimeout(100)
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, key)
        await page.evaluate(() => window.scrollTo(0, 0))
        await page.screenshot({ path: captures + "/" + key + "-" + width + "-" + mode + ".png", fullPage: true })
      }
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.waitForTimeout(220)
  }
  const isolate = async (page) => {
    page.setDefaultTimeout(16000)
    await page.route("**/*", (r) => (new URL(r.request().url()).origin === origin ? r.continue() : r.abort()))
  }
  await isolate(p)
  await p.goto(base)
  step = "provision"
  await field("Business name").fill("Cedar Window Care")
  await p.locator("[name=slug]").fill("cedar-test")
  step = "submit draft"
  await btn("Save draft").click()
  step = "open synthetic draft"
  await btn("Cedar Window Care cedar-test · draft").click()
  await p.getByRole("link", { name: "Manage workspace" }).click()
  step = "settings"
  for (const [name, value] of Object.entries({
    greeting: "Thanks for calling Cedar Window Care. How may I help?",
    hours: "Monday through Friday, 8 AM to 5 PM",
    services: "Window cleaning and screen repairs",
    faqs: "Do you offer estimates? Yes, the office can arrange one.",
    after: "Take a message for the next working day.",
    email: "sink@example.invalid",
  }))
    await p.locator("[name=" + name + "]").fill(value)
  await btn("Save settings").click()
  async function confirm(name, result) {
    step = name
    await btn(name).click()
    step = name + " confirm"
    await p.getByRole("dialog").getByRole("button", { name, exact: true }).click()
    step = name + " outcome " + String(result)
    await p
      .getByText(result)
      .first()
      .waitFor()
      .catch(async (err) => {
        console.error(
          "Status",
          (await p.locator(".mc-count,.dp-error").allTextContents()).map((t) => t.slice(0, 75)),
        )
        throw err
      })
  }
  local.counts.fail = true
  await confirm("Verify and apply", /Verification failed/)
  local.counts.fail = false
  await confirm("Verify and apply", /Provider configuration verified/)
  await field("Included minutes").fill("1")
  await confirm("Start trial", /Workspace updated/)
  await take("service")
  await p.reload()
  await confirm("Issue invitation", /New invitation ready/)
  const url = await field("Private invitation").inputValue()
  step = "owner exchange"
  const o = await browser.newPage({ baseURL: origin, serviceWorkers: "block", reducedMotion: "reduce" })
  await isolate(o)
  const landing = await o.goto(url)
  assert.match(landing.headers()["cache-control"], /no-store/)
  assert.equal(landing.headers()["referrer-policy"], "no-referrer")
  assert.equal(landing.headers()["x-frame-options"], "DENY")
  assert.equal(await o.locator("form.fixtureEntry").getAttribute("method"), "post")
  assert.equal(
    (await o.context().cookies()).some((c) => c.name === "ml_customer"),
    false,
  )
  await btn("Accept invitation", o).waitFor()
  assert.equal(new URL(o.url()).hash.length, 0)
  assert.equal(new URL(o.url()).search, "")
  await btn("Accept invitation", o).click()
  await o.getByRole("heading", { name: "Welcome back" }).waitFor()
  await take("empty", o)
  await o.goto("/w/cedar-test/settings")
  await take("settings", o)
  await btn("Turn on email", o).click()
  await o.getByText("Notification preference saved.").waitFor()
  step = "signed admission"
  const post = async (data, signed = true) => {
    const body = JSON.stringify(data)
    return fetch(origin + "/api/customer/retell", {
      method: "POST",
      headers: { "X-Retell-Signature": signed ? signRetellWebhook(body, "local-signed-events-only") : "bad" },
      body,
    })
  }
  const call = { call_id: "call_test", to_number: "+18175550123", from_number: "+18175550176" }
  const admission = { event: "call_inbound", call_inbound: call }
  assert.equal((await post(admission, false)).status, 401)
  const reject = async (id, extra = {}) =>
    assert.deepEqual(
      await (await post({ ...admission, call_inbound: { ...call, call_id: id, ...extra } })).json(),
      { call_inbound: { reject: true } },
    )
  await reject("wrong-agent", { agent_id: "other" })
  await reject("unknown", { to_number: "+18175550111" })
  await o.goto("/w/cedar-test/receptionist")
  o.once("dialog", (d) => d.accept())
  await btn("Pause calls", o).click()
  await btn("Resume calls", o).waitFor()
  await reject("paused")
  await btn("Resume calls", o).click()
  await btn("Pause calls", o).waitFor()
  const admitted = await (await post(admission)).json()
  assert.equal(admitted.call_inbound.override_agent_id, "agent_cedar")
  const event = {
    event: "call_analyzed",
    call: {
      ...call,
      agent_id: "agent_cedar",
      start_timestamp: Date.now() - 65000,
      end_timestamp: Date.now(),
      call_type: "phone_call",
      direction: "inbound",
      transcript_object: [
        { role: "agent", content: admitted.call_inbound.agent_override.retell_llm.begin_message },
        { role: "user", content: "Please call me back about repairing a window screen." },
      ],
      call_analysis: {
        call_summary: "Morgan requested an estimate for window screen repair.",
        custom_analysis_data: {
          callback_requested: true,
          caller_name: "Morgan Lee",
          callback_number: call.from_number,
        },
      },
    },
  }
  step = "summary, replay and SMTP"
  local.counts.transient = 1
  assert.equal((await post(event)).status, 204)
  assert.equal((await post(event)).status, 204)
  await reject("exhausted")
  for (let i = 0; i < 70 && !local.counts.mail; i++) await o.waitForTimeout(100)
  assert.equal(local.counts.mail, 1)
  assert.equal(local.counts.transient, 0)
  assert.equal((await local.db.query("select attempts from workspace_alerts")).rows[0].attempts, 2)
  // Older records and partial provider results can have no outcome.
  await local.db.query("update workspace_calls set outcome=null where vendor_call_id='call_test'")
  step = "callback"
  await o.goto("/w/cedar-test/calls")
  await o
    .getByRole("button", { name: /Mark done/ })
    .first()
    .waitFor()
  assert.equal(await o.locator('a[href^="tel:"]').count(), 0)
  await take("inbox", o)
  await btn("Transcript", o).first().click()
  await o.getByText("Please call me back about repairing a window screen.").first().waitFor()
  await btn("Summary", o).first().click()
  await o
    .getByRole("button", { name: /Mark done/ })
    .first()
    .click()
  await o.getByText("Undo", { exact: true }).waitFor()
  await o.reload()
  await o
    .getByRole("button", { name: /Reopen/ })
    .first()
    .click()
  await o.getByText("Undo", { exact: true }).waitFor()
  await o.goto("/w/cedar-test/receptionist")
  await take("sam", o)
  await o.goto("/w/cedar-test")
  await take("owner", o)
  step = "operator review"
  await btn("Hide credentials").click()
  await p.reload()
  await p.getByText(/Accepted by mail server/).waitFor()
  await take("delivery")
  const operator = p.url()
  step = "trial call feed"
  await p.locator(".dp-pagehead a").click()
  await p
    .getByText(/Morgan requested/)
    .first()
    .waitFor()
  await p.goto(operator)
  await btn("Replace invitation").click()
  await p.getByRole("dialog").getByRole("button", { name: "Issue invitation", exact: true }).click()
  await field("Private invitation").waitFor()
  step = "revocation and backup code"
  await o.reload()
  await o.getByLabel("Backup code").waitFor()
  step = "display backup code"
  await p.getByText("Show backup code").click()
  const backup = await p.locator("details code").innerText()
  assert.equal(backup.length, 16)
  step = "submit backup code"
  await o.getByLabel("Backup code").fill(backup)
  await btn("Continue", o).click()
  step = "authenticated dashboard after code"
  await o.getByRole("heading", { name: "Welcome back" }).waitFor()
  await p.reload()
  await confirm("Activate", /Workspace updated/)
  await p.reload()
  await confirm("Issue invitation", /New invitation ready/)
  const paid = await field("Private invitation").inputValue()
  step = "open paid invitation"
  await o.goto(paid)
  await btn("Accept invitation", o).click()
  step = "password enrollment"
  await o.getByLabel("New password").waitFor()
  await take("enroll", o)
  const password = crypto.randomUUID()
  await o.getByLabel("New password").fill(password)
  step = "save password"
  await btn("Save and sign in", o).click()
  await o.getByRole("heading", { name: "Welcome back" }).waitFor()
  await o.goto("/w/cedar-test/settings")
  step = "sign out"
  await btn("Sign out", o).click()
  await o.getByLabel("Backup code").waitFor()
  step = "replay paid invitation"
  await o.goto(paid)
  await btn("Accept invitation", o).click()
  await o
    .getByRole("alert")
    .filter({ hasText: /Access unavailable/ })
    .waitFor()
  await take("entry-error", o)
  step = "renew password"
  await btn("Sign in with a password", o).click()
  await take("renew", o)
  await o.getByLabel("Password", { exact: true }).fill(password)
  await btn("Sign in", o).click()
  await o.getByRole("heading", { name: "Welcome back" }).waitFor()
  await p.reload()
  step = "ambiguous SMTP response"
  await o.goto("/w/cedar-test/settings")
  await btn("Turn on email", o).click()
  await o.getByText("Notification preference saved.").waitFor()
  local.counts.disconnect = true
  const call_id = "call_uncertain"
  assert.ok(
    (await (await post({ ...admission, call_inbound: { ...call, call_id } })).json()).call_inbound
      .override_agent_id,
  )
  const uncertain = { ...event, call: { ...event.call, call_id } }
  assert.equal((await post(uncertain)).status, 204)
  let delivery
  for (let i = 0; i < 100; i++) {
    delivery = (
      await local.db.query(
        "select state,attempts from workspace_alerts a join workspace_calls c on c.id=a.call_id where vendor_call_id='call_uncertain'",
      )
    ).rows[0]
    if (delivery?.state === "unknown") break
    await o.waitForTimeout(100)
  }
  assert.deepEqual(delivery, { state: "unknown", attempts: 1 })
  assert.equal((await post(uncertain)).status, 204)
  await p.reload()
  await p.getByText(/Delivery uncertain/).waitFor()
  assert.equal(local.counts.mail, 2)
  local.counts.fail = true
  await confirm("Verify and apply", /Verification failed/)
  await reject("unavailable")
  local.counts.fail = false
  local.counts.fallback = true
  await p.reload()
  await confirm("Verify and apply", /Verification failed/)
  await reject("unsafe-fallback")
  local.counts.fallback = false
  await p.reload()
  await confirm("Verify and apply", /Provider configuration verified/)
  await confirm("Suspend", /Workspace updated/)
  step = "suspended"
  await o.reload()
  await o.getByLabel("Backup code").waitFor()
  assert.equal(
    (await (await post({ ...admission, call_inbound: { ...call, call_id: "next" } })).json()).call_inbound.reject,
    true,
  )
  console.log(
    "PASS · provisioning, fallback rejection, renewal, replay, signed webhook, SMTP retry, incomplete outcomes, callbacks and suspension",
  )
} catch (error) {
  console.error(
    "Failed at",
    step,
    error.name,
    error.message
      .split("\n")
      .filter((line) => line.includes("waiting for") && !line.includes("http"))
      .map((x) => x.slice(0, 132)),
    error.code || "",
    typeof error.actual === "number" ? error.actual : "",
  )
  process.exitCode = 1
} finally {
  await browser?.close()
  server.kill("SIGTERM")
  if (server.exitCode === null && server.signalCode === null) await once(server, "exit")
  await local.close()
}
