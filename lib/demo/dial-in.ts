export type DialSessionState = {
  endedAt: string | null
  dialInActive: boolean
  dialInExpiresAt: string | null
}

/** End an open session and clear dial-in. An already-ended session only loses a leftover dial-in flag. */
export function sessionAfterArchive<T extends DialSessionState>(session: T, nowIso: string): T {
  if (session.endedAt && !session.dialInActive) return session
  return {
    ...session,
    endedAt: session.endedAt ?? nowIso,
    dialInActive: false,
    dialInExpiresAt: null,
  }
}

/** A dial-in route is live only while the session is open, unexpired, and the profile is not paused or archived. */
export function liveDialIn<S extends DialSessionState, P extends { paused?: boolean; profile: { status: string } }>(
  session: S | null | undefined,
  profile: P | null | undefined,
  now = Date.now(),
): { session: S; profile: P } | null {
  if (!session || !profile) return null
  if (profile.paused) return null
  if (profile.profile.status === "archived") return null
  if (session.endedAt || !session.dialInActive) return null
  if (!session.dialInExpiresAt || Date.parse(session.dialInExpiresAt) <= now) return null
  return { session, profile }
}
