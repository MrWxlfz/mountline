import { requireDemoAdmin } from "@/lib/auth/admin"
import { DemoList } from "@/components/demo/list"
import { DemoShell } from "@/components/demo/shell"
import { lineState, type LineState } from "@/lib/demo/line"
import { listLineSessions, listProfiles } from "@/lib/demo/store"
import { industries } from "@/lib/receptionist/studio/industries"

export default async function DemoHomePage() {
  await requireDemoAdmin("/demo")
  const result = await listProfiles()
  const sessions = await listLineSessions()
  const now = new Date().getTime()
  const lines: Record<string, LineState> = {}
  if (result.ok) {
    for (const demo of result.data) {
      const session = sessions.ok ? sessions.data.find((item) => item.profileId === demo.id) ?? null : null
      lines[demo.id] = lineState({ paused: demo.paused, status: demo.profile.status, session, now })
    }
  }
  const labels = Object.fromEntries(industries.map((industry) => [industry.id, industry.label]))
  return (
    <DemoShell crumbs={[{ label: "Demos" }]}>
      {result.ok ? (
        <DemoList demos={result.data} industries={labels} lines={lines} />
      ) : (
        <>
          <div className="dp-pagehead"><h1>Demos</h1></div>
          <p className="dp-note">{result.error}</p>
        </>
      )}
    </DemoShell>
  )
}
