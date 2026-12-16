// Follow-up shots for the Phase 1 review: About, onboarding, editors, error retry.
// DEMO_PORTAL_FIXTURE=1 DEMO_DIAL_IN_ENABLED=1 next dev, then: node scripts/screens-review.mjs

import { mkdirSync } from "node:fs"
import { chromium } from "playwright-core"

const base = process.env.SCREEN_BASE ?? "http://127.0.0.1:3456"
const out = process.env.SCREEN_OUT ?? "/opt/cursor/artifacts/design-phase1"
const themes = ["light", "dark"]
const heightFor = { 390: 844, 768: 1024, 1440: 900 }

mkdirSync(out, { recursive: true })

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? "/usr/bin/google-chrome",
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
})

async function signIn(page, slug) {
  await page.goto(`${base}/o/${slug}`, { waitUntil: "networkidle" })
  const digit = page.getByLabel("Digit 1")
  if (await digit.count()) {
    await page.waitForTimeout(400)
    const code = "142857"
    for (let index = 0; index < code.length; index += 1) {
      await digit.nth(0).waitFor()
      await page.locator(".digits input").nth(index).click()
      await page.keyboard.type(code[index], { delay: 40 })
    }
    await page.getByRole("button", { name: "Continue" }).click()
    await page.getByRole("heading", { name: "Keller Family Dental" }).waitFor({ timeout: 15000 })
  }
}

for (const theme of themes) {
  for (const width of [390, 768, 1440]) {
    const context = await browser.newContext({
      viewport: { width, height: heightFor[width] },
      colorScheme: theme,
      reducedMotion: "reduce",
      deviceScaleFactor: 1,
    })
    const page = await context.newPage()
    await page.goto(`${base}/#about`, { waitUntil: "networkidle" })
    await page.locator("#about").scrollIntoViewIfNeeded()
    await page.screenshot({ path: `${out}/about-${width}-${theme}.png` })
    await context.close()
  }
}

for (const theme of themes) {
  for (const width of [390, 1440]) {
    const context = await browser.newContext({
      viewport: { width, height: heightFor[width] },
      colorScheme: theme,
      reducedMotion: "reduce",
      deviceScaleFactor: 1,
    })
    const page = await context.newPage()
    await signIn(page, "keller-family-dental")
    await page.evaluate(() => localStorage.removeItem("ml-owner-onboarded:keller-family-dental"))
    await page.goto(`${base}/o/keller-family-dental`, { waitUntil: "networkidle" })
    const dialog = page.getByRole("dialog", { name: "Welcome" })
    await dialog.waitFor({ timeout: 10000 })
    for (let step = 1; step <= 4; step += 1) {
      await page.screenshot({ path: `${out}/onboarding-${step}-${width}-${theme}.png` })
      if (step < 4) await dialog.getByRole("button", { name: "Next" }).click()
    }
    await dialog.getByRole("button", { name: "Open" }).click()
    await dialog.waitFor({ state: "hidden", timeout: 8000 })
    for (const section of ["greeting", "hours", "answers", "services", "handling"]) {
      await page.goto(`${base}/o/keller-family-dental/receptionist/${section}`, { waitUntil: "networkidle" })
      await page.getByRole("heading", { level: 1 }).waitFor()
      const bad = await page.getByText("Something went wrong").count()
      if (bad) throw new Error(`${section} rendered an error`)
      await page.screenshot({ path: `${out}/editor-${section}-${width}-${theme}.png`, fullPage: true })
    }
    await page.goto(`${base}/o/keller-family-dental/settings/help`, { waitUntil: "networkidle" })
    await page.screenshot({ path: `${out}/help-${width}-${theme}.png`, fullPage: true })
    await context.close()
  }
}

const errorContext = await browser.newContext({
  viewport: { width: 390, height: 844 },
  colorScheme: "light",
  reducedMotion: "reduce",
})
const errorPage = await errorContext.newPage()
await signIn(errorPage, "keller-family-dental")
await errorPage.evaluate(() => localStorage.setItem("ml-owner-onboarded:keller-family-dental", "1"))
await errorPage.goto(`${base}/o/keller-family-dental?state=error`, { waitUntil: "networkidle" })
await errorPage.getByRole("button", { name: "Try again" }).waitFor()
await errorPage.screenshot({ path: `${out}/overview-error-390-light.png`, fullPage: true })
await errorContext.close()

await browser.close()
console.log("review screenshots written")
