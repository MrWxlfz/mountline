import { deflateSync } from "node:zlib"

const MARK = [
  [1.5, 16],
  [6.8, 7.6],
  [9.6, 11.2],
  [14, 2.6],
  [20.5, 16],
] as const

function crc32(buf: Buffer) {
  let c = ~0
  for (const byte of buf) {
    c ^= byte
    for (let bit = 0; bit < 8; bit += 1) c = (c >>> 1) ^ (0xedb88320 & -(c & 1))
  }
  return ~c >>> 0
}

function chunk(type: string, data: Buffer) {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body))
  return Buffer.concat([length, body, crc])
}

function distanceToSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number) {
  const dx = bx - ax
  const dy = by - ay
  const len = dx * dx + dy * dy
  const t = len === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len))
  const x = ax + t * dx
  const y = ay + t * dy
  return Math.hypot(px - x, py - y)
}

/** White mountain mark on pure black. iOS masks the square; the file stays square. */
export function renderOwnerIcon(size: number, maskable = false) {
  const raw = Buffer.alloc((size * 4 + 1) * size)
  const minX = 1.5
  const maxX = 20.5
  const minY = 2.6
  const maxY = 16
  const span = maskable ? 0.42 : 0.58
  const scale = (size * span) / Math.max(maxX - minX, maxY - minY)
  const cx = (minX + maxX) / 2
  const cy = (minY + maxY) / 2
  const mid = (size - 1) / 2
  const points = MARK.map(([x, y]) => [mid + (x - cx) * scale, mid + (y - cy) * scale])
  const radius = Math.max(1.6, scale * 0.95)
  for (let y = 0; y < size; y += 1) {
    const row = y * (size * 4 + 1)
    raw[row] = 0
    for (let x = 0; x < size; x += 1) {
      let nearest = radius + 2
      for (let i = 0; i < points.length - 1; i += 1) {
        const dist = distanceToSegment(x, y, points[i][0], points[i][1], points[i + 1][0], points[i + 1][1])
        if (dist < nearest) nearest = dist
      }
      const ink = Math.max(0, Math.min(1, radius + 0.65 - nearest))
      const tone = Math.round(255 * ink)
      const i = row + 1 + x * 4
      raw[i] = tone
      raw[i + 1] = tone
      raw[i + 2] = tone
      raw[i + 3] = 255
    }
  }
  return raw
}

const LAUNCH_SIZES = new Set(["1170x2532", "1284x2778", "1290x2796", "1125x2436", "828x1792", "750x1334"])
const launchCache = new Map<string, Buffer>()

/** Solid black launch image. iOS uses the size that matches the phone. */
export function blackLaunchPng(width: number, height: number) {
  const key = `${width}x${height}`
  if (!LAUNCH_SIZES.has(key)) return null
  const cached = launchCache.get(key)
  if (cached) return cached
  const raw = Buffer.alloc((width + 1) * height)
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8
  ihdr[9] = 0
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ])
  launchCache.set(key, png)
  return png
}

export function ownerIconPng(size = 180, maskable = false) {
  const raw = renderOwnerIcon(size, maskable)
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8
  ihdr[9] = 6
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ])
}
