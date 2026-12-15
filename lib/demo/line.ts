export const LINE_WINDOW_MS = 7 * 24 * 60 * 60 * 1000

export type LineSession = {
  endedAt: string | null
  dialInActive: boolean
  dialInExpiresAt: string | null
}

export type LineState = "live" | "paused" | "expired" | "off"

/** What the admin home shows for a shop. Expired wins over paused when the week is over. */
export function lineState(input: {
  paused: boolean
  status: string
  session: LineSession | null
  now: number
}): LineState {
  if (input.status === "archived") return "off"
  const session = input.session
  const onRecord = Boolean(session && !session.endedAt && session.dialInActive)
  if (!onRecord) return input.paused ? "paused" : "off"
  if (!session?.dialInExpiresAt || Date.parse(session.dialInExpiresAt) <= input.now) return "expired"
  if (input.paused) return "paused"
  return "live"
}

export function lineStateLabel(state: LineState) {
  if (state === "live") return "On demo line"
  if (state === "paused") return "Paused"
  if (state === "expired") return "Expired"
  return "Off the line"
}

/**
 * The phone line may name a shop only while dial-in is enabled, a session is live,
 * and that shop is not paused, expired, archived, or missing.
 */
export function lineIsLive(input: {
  dialInEnabled: boolean
  hasProfile: boolean
  hasSession: boolean
  paused: boolean
  expired: boolean
  archived: boolean
}) {
  return Boolean(
    input.dialInEnabled &&
      input.hasProfile &&
      input.hasSession &&
      !input.paused &&
      !input.expired &&
      !input.archived,
  )
}
