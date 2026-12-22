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

test("marketing stays light and Mountline ID does not offer signup", () => {
  assert.match(marketingLayout, /colorScheme: "light"/)
  assert.doesNotMatch(marketingLayout, /prefers-color-scheme: dark/)
  assert.doesNotMatch(homepage, /AppearanceSelector/)
  assert.match(mountlineId, /<IdentityFrame>/)
  assert.doesNotMatch(mountlineId, /AppearanceSelector/)
  assert.match(mountlineId, /withSignUp=\{false\}/)
})

test("the console and owner workspace share the product appearance controls", () => {
  const appearance = readFileSync(join(root, "components/mountline/appearance.tsx"), "utf8")
  assert.match(appearance, /"system", "light", "dark"/)
  assert.match(appearance, /prefers-color-scheme: dark/)
  assert.match(appearance, /mountline\.product\.appearance/)
  for (const path of ["demo/console-frame", "owner/workspace-frame"]) {
    const frame = readFileSync(join(root, "components", path + ".tsx"), "utf8")
    assert.match(frame, /useAppearance\(\)/)
  }
})
