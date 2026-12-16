import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const root = process.cwd()
const globals = readFileSync(join(root, "app/globals.css"), "utf8")
const rootLayout = readFileSync(join(root, "app/layout.tsx"), "utf8")
const homepage = readFileSync(join(root, "app/(marketing)/page.tsx"), "utf8")
const marketingLayout = readFileSync(join(root, "app/(marketing)/layout.tsx"), "utf8")
const mountlineId = readFileSync(join(root, "app/id/mountline-id-form.tsx"), "utf8")

test("appearance defaults to system and uses a stable persistence key", () => {
  assert.match(rootLayout, /defaultTheme="system"/)
  assert.match(rootLayout, /enableSystem/)
  assert.match(rootLayout, /storageKey="mountline-appearance"/)
  assert.match(rootLayout, /disableTransitionOnChange/)
})

test("light and dark themes define the semantic surface and feedback tokens", () => {
  for (const token of [
    "--background",
    "--foreground",
    "--surface",
    "--surface-elevated",
    "--input-background",
    "--hover",
    "--focus-ring",
    "--success",
    "--warning",
    "--error",
    "--information",
    "--overlay",
  ]) {
    assert.ok(globals.split(token).length >= 3, `${token} must exist in light and dark scopes`)
  }
  assert.match(globals, /\.dark\s*\{/)
  assert.match(globals, /prefers-reduced-motion:\s*reduce/)
})

test("the public site follows the device theme and has no appearance controls", () => {
  assert.match(marketingLayout, /prefers-color-scheme: light/)
  assert.match(marketingLayout, /prefers-color-scheme: dark/)
  assert.match(marketingLayout, /#000000/)
  assert.doesNotMatch(marketingLayout, /colorScheme: "light"/)
  assert.doesNotMatch(homepage, /AppearanceSelector/)
  assert.match(mountlineId, /className="mk-id/)
  assert.doesNotMatch(mountlineId, /AppearanceSelector/)
  assert.match(mountlineId, /withSignUp=\{false\}/)
})
