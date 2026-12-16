import { formatClock, type DayHours, type DayId } from "./hours.ts"

export type PresenceState = "answering" | "call" | "paused" | "off" | "unset"

export type Presence = {
  state: PresenceState
  label: string
  detail: string
  /** Demo line is the shared Mountline number. A dedicated business line would be "line". */
  scope: "demo" | "line" | "none"
}

const weekday: Record<string, DayId> = {
  Mon: "mon",
  Tue: "tue",
  Wed: "wed",
  Thu: "thu",
  Fri: "fri",
  Sat: "sat",
  Sun: "sun",
}

/** Whether the shop is inside today's saved hours, in the shop's time zone. */
export function hoursPhrase(hours: readonly DayHours[], timeZone: string, now: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now)
  const day = weekday[parts.find((part) => part.type === "weekday")?.value ?? ""]
  const hour = Number(parts.find((part) => part.type === "hour")?.value)
  const minute = Number(parts.find((part) => part.type === "minute")?.value)
  const row = hours.find((item) => item.day === day)
  if (!row || row.closed || !Number.isFinite(hour) || !Number.isFinite(minute)) return "After hours. Sam takes a message."
  const [openHour, openMinute] = row.open.split(":").map(Number)
  const [closeHour, closeMinute] = row.close.split(":").map(Number)
  const at = hour * 60 + minute
  if (at >= openHour * 60 + openMinute && at < closeHour * 60 + closeMinute) {
    return `Open until ${formatClock(row.close)}.`
  }
  return "After hours. Sam takes a message."
}

/**
 * What the owner should believe about Sam right now.
 * `dialInEnabled` is DEMO_DIAL_IN_ENABLED. `onDemoLine` is this profile being the live route.
 */
export function receptionistPresence(input: {
  paused: boolean
  archived: boolean
  dialInEnabled: boolean
  sessionConfigured: boolean
  expired: boolean
  onDemoLine: boolean
  hoursDetail: string
}): Presence {
  if (input.archived) {
    return { state: "off", label: "Sam is off", detail: "This business isn't taking calls.", scope: "none" }
  }
  if (input.paused) {
    return { state: "paused", label: "Sam is paused", detail: "While Sam is paused, Sam won't answer your calls.", scope: "none" }
  }
  if (!input.sessionConfigured) {
    return { state: "unset", label: "Not set up", detail: "Sam isn't connected to a phone line yet.", scope: "none" }
  }
  if (!input.dialInEnabled || input.expired || !input.onDemoLine) {
    return { state: "off", label: "Sam is off", detail: "Call routing isn't turned on.", scope: "none" }
  }
  return {
    state: "answering",
    label: "Sam is answering",
    detail: `Demo line. ${input.hoursDetail}`,
    scope: "demo",
  }
}
