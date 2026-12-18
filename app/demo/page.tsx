import { requireDemoAdmin } from "@/lib/auth/admin"
import { DemoList } from "@/components/demo/list"
import { DemoShell } from "@/components/demo/shell"
import { lineState } from "@/lib/demo/line"
import { demoPortalNumber, displayPhone } from "@/lib/demo/phones"
import { listLineSessions, listProfiles, consoleInvitations } from "@/lib/demo/store"
import { industries } from "@/lib/receptionist/studio/industries"
import { demoFixtureEnabled } from "@/lib/demo/fixture-mode"

export default async function DemoHomePage() {
  await requireDemoAdmin("/demo")
  const [result, sessions] = await Promise.all([listProfiles(), listLineSessions()])
  const access = result.ok ? await consoleInvitations() : null
  const now = new Date().getTime()
  const number = demoPortalNumber()
  const enabled = process.env.DEMO_DIAL_IN_ENABLED === "1" && !!number
  const rows = result.ok
    ? result.data.map((demo) => {
        const session = sessions.ok
          ? (sessions.data.find((item) => item.profileId === demo.id && !item.endedAt) ?? null)
          : null
        const invite = access?.find((item) => item.profile_id === demo.id)
        const { businessName, status, brandColor, city, industry } = demo.profile
        const line = lineState({ paused: demo.paused, status, session, now })
        return {
          id: demo.id,
          businessName,
          brandColor,
          city,
          industry: industries.find((i) => i.id === industry)?.label ?? industry,
          status,
          line,
          until: session?.dialInExpiresAt ?? null,
          lastUsed: demo.lastUsedAt,
          updated: demo.updatedAt,
          invite: !access
            ? "Unavailable"
            : !invite
              ? "No active link"
              : Date.parse(invite.expires_at) <= now
                ? "Expired"
                : invite.first_seen_at
                  ? "Opened"
                  : "Invited",
          expires: invite?.expires_at ?? null,
        }
      })
    : []
  return (
    <DemoShell crumbs={[{ label: "Sales demos" }]}>
      {result.ok ? (
        <DemoList
          demos={rows}
          enabled={enabled}
          local={demoFixtureEnabled()}
          failed={!sessions.ok}
          number={number ? displayPhone(number) : null}
        />
      ) : (
        <p role="alert" className="dp-note">
          {result.error}
        </p>
      )}
    </DemoShell>
  )
}
