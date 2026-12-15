import assert from "node:assert/strict"
import { existsSync } from "node:fs"
import { join } from "node:path"
import test from "node:test"

const root = process.cwd()

test("Signal's HTTP routes are gone with the dashboard", () => {
  for (const path of ["app/api/signal", "app/api/scout", "app/dashboard/signal"]) {
    assert.equal(existsSync(join(root, path)), false, path)
  }
})
