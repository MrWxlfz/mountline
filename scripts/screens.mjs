// Phase 1 screenshots, keyboard focus, and contrast. Fixture mode only.
// DEMO_PORTAL_FIXTURE=1 DEMO_DIAL_IN_ENABLED=1 next dev, then: node scripts/screens.mjs

import { mkdirSync } from "node:fs"
import { chromium } from "playwright-core"

const base = process.env.SCREEN_BASE ?? "http://127.0.0.1:3456"
const out = process.env.SCREEN_OUT ?? "/opt/cursor/artifacts/design-phase1"
const widths = [390, 768, 1280, 1440]
const themes = ["light", "dark"]
const heightFor = { 390: 844, 768: 1024, 1280: 800, 1440: 900 }

mkdirSync(out, { recursive: true })

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? "/usr/bin/google-chrome",
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
})

const problems = []

async function shot(page, name) {
  if (!name.includes("loading")) await page.locator("h1").first().waitFor({ timeout: 45000 })
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: true })
}

async function signIn(page, slug) {
  await page.goto(`${base}/o/${slug}`, { waitUntil: "domcontentloaded" })
  const digit = page.getByLabel("Digit 1")
  if (await digit.count()) {
    const code = "142857"
    for (let attempt = 0; attempt < 6; attempt += 1) {
      for (let index = 0; index < code.length; index += 1) {
        await page.evaluate(({ index, char }) => {
          const input = document.querySelectorAll(".digits input")[index]
          const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set
          set.call(input, char)
          input.dispatchEvent(new Event("input", { bubbles: true }))
        }, { index, char: code[index] })
        await page.waitForTimeout(100)
      }
      if (await page.getByRole("button", { name: "Continue" }).isEnabled()) break
      await page.waitForTimeout(400)
    }
    if (!(await page.getByRole("button", { name: "Continue" }).isEnabled())) {
      throw new Error("Passcode did not enable Continue")
    }
    await page.getByRole("button", { name: "Continue" }).click()
    await page.waitForTimeout(1000)
  }
  await page.evaluate((key) => localStorage.setItem(key, "1"), `ml-owner-onboarded:${slug}`)
  await page.goto(`${base}/o/${slug}`, { waitUntil: "domcontentloaded" })
}

async function axe(page, name) {
  await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" })
  const violations = await page.evaluate(async () => {
    const result = await window.axe.run(document, {
      runOnly: { type: "rule", values: ["color-contrast"] },
    })
    return result.violations.map((item) => ({
      impact: item.impact,
      help: item.help,
      nodes: item.nodes.slice(0, 4).map((node) => node.target.join(" ")),
    }))
  })
  if (violations.length) problems.push({ name, kind: "contrast", violations })
}

async function keys(page, name) {
  await page.locator("body").click({ position: { x: 8, y: 8 } })
  const seen = []
  for (let index = 0; index < 12; index += 1) {
    await page.keyboard.press("Tab")
    const focus = await page.evaluate(() => {
      const el = document.activeElement
      if (!el || el === document.body) return null
      const style = getComputedStyle(el)
      return {
        name: el.getAttribute("aria-label") || el.textContent?.trim().slice(0, 40) || el.tagName,
        outline: style.outlineStyle,
        width: style.outlineWidth,
      }
    })
    if (!focus) continue
    seen.push(focus)
    if (focus.outline === "none" || focus.width === "0px") problems.push({ name, kind: "focus", focus })
  }
  return seen
}

for (const theme of themes) {
  for (const width of widths) {
    const context = await browser.newContext({
      viewport: { width, height: heightFor[width] },
      colorScheme: theme,
      reducedMotion: "reduce",
      deviceScaleFactor: 1,
    })
    const page = await context.newPage()
    const tag = `${width}-${theme}`
    await page.goto(`${base}/`, { waitUntil: "domcontentloaded" })
    await shot(page, `home-${tag}`)
    await page.goto(`${base}/contact`, { waitUntil: "domcontentloaded" })
    await shot(page, `contact-empty-${tag}`)
    await page.getByRole("button", { name: "Website" }).click()
    await page.getByRole("button", { name: "Google Business Profile" }).click()
    await page.getByLabel("Name", { exact: true }).fill("Jordan Hale")
    await page.getByLabel("Business name").fill("Keller Family Dental of North Texas")
    await page.getByLabel("Email").fill("jordan@example.test")
    await page.getByLabel("Phone (optional)").fill("(817) 555-0142")
    await page.getByLabel("Anything I should know?").fill("The hours on Google are wrong, and the phone rings out after lunch. We need a site that says what we actually do.")
    await shot(page, `contact-filled-${tag}`)
    await page.goto(`${base}/contact?preview=error`, { waitUntil: "domcontentloaded" })
    await shot(page, `contact-error-${tag}`)
    await page.goto(`${base}/contact?preview=success&interest=sam`, { waitUntil: "domcontentloaded" })
    await shot(page, `contact-success-${tag}`)
    await page.goto(`${base}/o/keller-family-dental`, { waitUntil: "domcontentloaded" })
    await shot(page, `signin-${tag}`)
    await signIn(page, "keller-family-dental")
    await shot(page, `overview-${tag}`)
    await page.goto(`${base}/o/keller-family-dental/calls`, { waitUntil: "domcontentloaded" })
    await shot(page, `calls-${tag}`)
    const href = await page.locator("a.list-main").first().getAttribute("href")
    await page.goto(`${base}${href}`, { waitUntil: "domcontentloaded" })
    await shot(page, `call-${tag}`)
    await page.goto(`${base}/o/keller-family-dental/receptionist`, { waitUntil: "domcontentloaded" })
    await shot(page, `receptionist-${tag}`)
    await page.goto(`${base}/o/keller-family-dental/settings`, { waitUntil: "domcontentloaded" })
    await shot(page, `settings-${tag}`)
    if (width === 1280 && theme === "light") {
      await page.goto(`${base}/`, { waitUntil: "domcontentloaded" })
      await keys(page, "home-keys")
      await axe(page, "home")
      await page.goto(`${base}/contact`, { waitUntil: "domcontentloaded" })
      await keys(page, "contact-keys")
      await axe(page, "contact")
      await page.goto(`${base}/o/keller-family-dental`, { waitUntil: "domcontentloaded" })
      await keys(page, "overview-keys")
      await axe(page, "overview")
      await page.goto(`${base}/o/keller-family-dental/calls`, { waitUntil: "domcontentloaded" })
      await keys(page, "calls-keys")
      const row = page.locator("a.list-main").first()
      const phone = page.locator("a.icon-btn").first()
      await row.focus()
      await phone.focus()
      await axe(page, "calls")
    }
    await context.close()
  }
}

const extra = await browser.newContext({
  viewport: { width: 390, height: 844 },
  colorScheme: "light",
  reducedMotion: "reduce",
})
const page = await extra.newPage()
await signIn(page, "keller-family-dental")
await page.goto(`${base}/o/keller-family-dental?state=empty`, { waitUntil: "domcontentloaded" })
await shot(page, "overview-empty-390-light")
await page.goto(`${base}/o/keller-family-dental?state=error`, { waitUntil: "domcontentloaded" })
await shot(page, "overview-error-390-light")
await page.goto(`${base}/o/keller-family-dental?state=long`, { waitUntil: "domcontentloaded" })
await shot(page, "overview-long-390-light")
await page.goto(`${base}/o/keller-family-dental/calls?state=long`, { waitUntil: "domcontentloaded" })
await shot(page, "calls-long-390-light")
const loading = page.goto(`${base}/o/keller-family-dental?state=loading`, { waitUntil: "commit" })
await page.waitForSelector(".skeleton", { timeout: 8000 })
await shot(page, "overview-loading-390-light")
await loading
await signIn(page, "ridge-line-auto")
await shot(page, "overview-paused-390-light")
await extra.clearCookies()
await page.goto(`${base}/o/keller-family-dental`, { waitUntil: "domcontentloaded" })
const digit = page.getByLabel("Digit 1")
if (await digit.count()) {
  await page.waitForTimeout(400)
  for (let index = 0; index < 6; index += 1) {
    await page.evaluate((index) => {
      const input = document.querySelectorAll(".digits input")[index]
      const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set
      set.call(input, "0")
      input.dispatchEvent(new Event("input", { bubbles: true }))
    }, index)
    await page.waitForTimeout(80)
  }
  await page.getByRole("button", { name: "Continue" }).click()
  await page.getByRole("alert").waitFor({ timeout: 8000 })
  await shot(page, "signin-error-390-light")
}
await extra.close()

await browser.close()
console.log(JSON.stringify({ problems }, null, 2))
if (problems.length) process.exitCode = 1
