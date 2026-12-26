import { mkdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"

export type WaitlistRecord = {
  email: string
  createdAt: string
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase()
}

export function validateEmail(value: string): string | null {
  const email = normalizeEmail(value)
  if (!email) return "Enter an email address."
  if (email.length > 254) return "That email address is too long."
  if (!emailPattern.test(email)) return "Enter a valid email address."
  return null
}

export function waitlistMode(): "file" | "unavailable" {
  return process.env.SENSE_WAITLIST_STORE === "file" ? "file" : "unavailable"
}

function storePath() {
  return path.join(process.cwd(), ".data", "waitlist.json")
}

async function readStore(): Promise<WaitlistRecord[]> {
  try {
    const raw = await readFile(storePath(), "utf8")
    const parsed = JSON.parse(raw) as WaitlistRecord[]
    return Array.isArray(parsed) ? parsed : []
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return []
    throw error
  }
}

export async function saveWaitlistEmail(email: string): Promise<
  | { ok: true; duplicate: boolean }
  | { ok: false; reason: "unavailable" | "invalid"; message: string }
> {
  const invalid = validateEmail(email)
  if (invalid) return { ok: false, reason: "invalid", message: invalid }

  if (waitlistMode() !== "file") {
    return {
      ok: false,
      reason: "unavailable",
      message:
        "Waitlist storage is not configured. This concept preview cannot save submissions yet.",
    }
  }

  const normalized = normalizeEmail(email)
  const records = await readStore()
  if (records.some((record) => record.email === normalized)) {
    return { ok: true, duplicate: true }
  }

  records.push({ email: normalized, createdAt: new Date().toISOString() })
  await mkdir(path.dirname(storePath()), { recursive: true })
  await writeFile(storePath(), JSON.stringify(records, null, 2))
  return { ok: true, duplicate: false }
}
