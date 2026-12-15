import assert from "node:assert/strict"
import test from "node:test"
import { ownerIconPng, renderOwnerIcon } from "../icon-png.ts"

test("the home-screen icon is a white mark on a square black field", () => {
  for (const size of [180, 192, 512]) {
    const png = ownerIconPng(size)
    assert.equal(png[0], 137)
    assert.equal(png.readUInt32BE(16), size)
    assert.equal(png.readUInt32BE(20), size)
    const raw = renderOwnerIcon(size)
    assert.equal(raw[1], 0)
    let white = 0
    for (let y = 0; y < size; y += 1) {
      const row = y * (size * 4 + 1)
      for (let x = 0; x < size; x += 1) {
        const i = row + 1 + x * 4
        assert.equal(raw[i], raw[i + 1])
        assert.equal(raw[i + 1], raw[i + 2])
        if (raw[i] === 255) white += 1
      }
    }
    assert.ok(white > 20)
  }
  const mask = renderOwnerIcon(512, true)
  const plain = renderOwnerIcon(512, false)
  const ink = (raw: Buffer, size: number) => {
    let n = 0
    for (let y = 0; y < size; y += 1) {
      const row = y * (size * 4 + 1)
      for (let x = 0; x < size; x += 1) if (raw[row + 1 + x * 4] > 0) n += 1
    }
    return n
  }
  assert.ok(ink(mask, 512) < ink(plain, 512))
})
