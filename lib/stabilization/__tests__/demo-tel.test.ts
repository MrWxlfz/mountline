import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import test from "node:test"
import { fileURLToPath } from "node:url"
import { PUBLIC_SAM_NUMBER } from "../../demo/phones.ts"
import { site } from "../../../content/site.ts"

const root = fileURLToPath(new URL("../../../", import.meta.url))
const read = (path: string) => readFile(new URL(path, `file://${root}/`), "utf8")

test("the public demo number stays the verified Sam line", () => {
  assert.equal(PUBLIC_SAM_NUMBER, "+18174820677")
  assert.equal(site.sam.tel, `tel:${PUBLIC_SAM_NUMBER}`)
  assert.equal(site.sam.number, "(817) 482-0677")
})

test("Call the demo is a tel: link wired onto the homepage and receptionist page", async () => {
  const [home, receptionist, marketing, widgets] = await Promise.all([
    read("app/(marketing)/page.tsx"),
    read("app/(marketing)/(public-receptionist)/receptionist/page.tsx"),
    read("components/mountline/marketing.tsx"),
    read("components/mountline/widgets.tsx"),
  ])
  assert.match(home, /<Marketing sam=\{false\}/)
  assert.match(receptionist, /<Marketing sam \/>/)
  assert.match(marketing, /<CallDemo \/>/)
  assert.match(marketing, /full \? <><CallDemo \/>/)
  assert.match(marketing, /: <><CallDemo \/>/)
  assert.match(widgets, /export function CallDemo/)
  assert.match(widgets, /<a id="hear" className="action" href=\{site\.sam\.tel\}>/)
  assert.doesNotMatch(widgets, /<button id="hear"/)
})
