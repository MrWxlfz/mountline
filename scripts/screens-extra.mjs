import { chromium } from "playwright-core"

const base = "http://127.0.0.1:3456"
const out = "/opt/cursor/artifacts/design-phase1"
const widths = [390, 768, 1280, 1440]
const themes = ["light", "dark"]
const heightFor = { 390: 844, 768: 1024, 1280: 800, 1440: 900 }
const problems = []

const browser = await chromium.launch({
  executablePath: "/usr/bin/google-chrome",
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
})

async function signIn(page, slug) {
  await page.goto(`${base}/o/${slug}`, { waitUntil: "networkidle" })
  await page.getByLabel("Digit 1").click()
  await page.keyboard.type("142857", { delay: 50 })
  await page.getByRole("button", { name: "Continue" }).click()
  await page.waitForTimeout(800)
  await page.evaluate((key) => localStorage.setItem(key, "1"), `ml-owner-onboarded:${slug}`)
  await page.goto(`${base}/o/${slug}`, { waitUntil: "networkidle" })
  await page.locator("h1").first().waitFor()
}

for (const theme of themes) {
  for (const width of widths) {
    const context = await browser.newContext({
      viewport: { width, height: heightFor[width] },
      colorScheme: theme,
      reducedMotion: "reduce",
    })
    const page = await context.newPage()
    const tag = `${width}-${theme}`
    await page.goto(`${base}/contact?preview=success&interest=sam`, { waitUntil: "domcontentloaded" })
    await page.locator("h1").first().waitFor()
    await page.screenshot({ path: `${out}/contact-success-${tag}.png`, fullPage: true })
    await signIn(page, "keller-family-dental")
    await page.goto(`${base}/o/keller-family-dental/receptionist`, { waitUntil: "domcontentloaded" })
    await page.locator("h1").first().waitFor()
    await page.screenshot({ path: `${out}/receptionist-${tag}.png`, fullPage: true })
    await context.close()
  }
}

const context = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  colorScheme: "light",
  reducedMotion: "reduce",
})
const page = await context.newPage()
await signIn(page, "keller-family-dental")

async function axe(name, url) {
  await page.goto(url, { waitUntil: "domcontentloaded" })
  await page.locator("h1").first().waitFor()
  await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" })
  const violations = await page.evaluate(async () => {
    const result = await window.axe.run(document, { runOnly: { type: "rule", values: ["color-contrast"] } })
    return result.violations.map((item) => ({
      impact: item.impact,
      nodes: item.nodes.slice(0, 3).map((node) => ({ target: node.target.join(" "), html: node.html.slice(0, 140) })),
    }))
  })
  if (violations.length) problems.push({ name, violations })
}

await axe("home", `${base}/`)
await axe("contact", `${base}/contact`)
await axe("overview", `${base}/o/keller-family-dental`)
await axe("calls", `${base}/o/keller-family-dental/calls`)
await axe("receptionist", `${base}/o/keller-family-dental/receptionist`)
await axe("settings", `${base}/o/keller-family-dental/settings`)

await page.goto(`${base}/o/keller-family-dental/calls`, { waitUntil: "domcontentloaded" })
const row = page.locator("a.list-main").first()
const phone = page.locator("a.icon-btn").first()
await row.focus()
const rowFocus = await page.evaluate(() => {
  const style = getComputedStyle(document.activeElement)
  return { name: document.activeElement?.getAttribute("href"), outline: style.outlineStyle, width: style.outlineWidth }
})
await phone.focus()
const phoneFocus = await page.evaluate(() => {
  const style = getComputedStyle(document.activeElement)
  return { name: document.activeElement?.getAttribute("aria-label"), outline: style.outlineStyle, width: style.outlineWidth }
})
if (rowFocus.outline === "none" || phoneFocus.outline === "none") problems.push({ name: "focus", rowFocus, phoneFocus })

await page.goto(`${base}/o/keller-family-dental/settings`, { waitUntil: "domcontentloaded" })
await page.getByRole("button", { name: "Sign out" }).scrollIntoViewIfNeeded()
await page.screenshot({ path: `${out}/settings-bottom-768-check.png`, fullPage: false })

await context.close()

for (const theme of ["light", "dark"]) {
  for (const width of [390, 1440]) {
    const paused = await browser.newContext({
      viewport: { width, height: heightFor[width] },
      colorScheme: theme,
      reducedMotion: "reduce",
    })
    const view = await paused.newPage()
    await signIn(view, "ridge-line-auto")
    await view.screenshot({ path: `${out}/overview-paused-${width}-${theme}.png`, fullPage: true })
    await paused.close()
  }
}

const errorContext = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: "light", reducedMotion: "reduce" })
const errorPage = await errorContext.newPage()
await errorPage.goto(`${base}/o/keller-family-dental`, { waitUntil: "domcontentloaded" })
await errorPage.getByLabel("Digit 1").click()
await errorPage.keyboard.type("000000", { delay: 30 })
await errorPage.getByRole("button", { name: "Continue" }).click()
await errorPage.getByRole("alert").waitFor({ timeout: 8000 })
await errorPage.screenshot({ path: `${out}/signin-error-390-light.png`, fullPage: true })
await errorContext.close()

await browser.close()
console.log(JSON.stringify({ rowFocus, phoneFocus, problems }, null, 2))
if (problems.length) process.exitCode = 1
