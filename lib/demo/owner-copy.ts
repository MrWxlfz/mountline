export const TRIAL_MINUTES = 60
export const TRIAL_DAYS = 7

export function chicagoGreeting(now: Date, firstName: string) {
  const hour = Number(
    new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", hour: "numeric", hourCycle: "h23" }).format(now),
  )
  const part = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"
  const name = firstName.replace(/\s+/g, " ").trim() || "there"
  return `Good ${part}, ${name}`
}

export function daysRemaining(startedAt: string, now: number, total = TRIAL_DAYS) {
  const start = Date.parse(startedAt)
  if (!Number.isFinite(start)) return total
  const elapsed = Math.floor(Math.max(0, now - start) / 86_400_000)
  return Math.max(0, total - elapsed)
}

export function minutesUsed(durationsMs: readonly (number | null)[], cap = TRIAL_MINUTES) {
  const ms = durationsMs.reduce<number>((sum, value) => sum + (typeof value === "number" && value > 0 ? value : 0), 0)
  return Math.min(cap, Math.round(ms / 60_000))
}

export function formatDuration(ms: number | null) {
  if (ms == null || ms < 0) return ""
  const total = Math.round(ms / 1000)
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${minutes}:${String(seconds).padStart(2, "0")}`
}

/** A call still on the line. Stale rows older than a few minutes are not shown as live. */
export function activeCall<T extends { status: string; startedAt: string | null }>(calls: readonly T[], now: number) {
  return (
    calls.find((call) => {
      if (call.status !== "in_progress" && call.status !== "starting") return false
      if (!call.startedAt) return false
      const age = now - Date.parse(call.startedAt)
      return age >= -5_000 && age < 5 * 60 * 1000
    }) ?? null
  )
}
