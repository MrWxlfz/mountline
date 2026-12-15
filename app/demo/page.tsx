import { requireDemoAdmin } from "@/lib/auth/admin"
import { DemoList } from "@/components/demo/list"
import { DemoShell } from "@/components/demo/shell"
import { listProfiles } from "@/lib/demo/store"
import { industries } from "@/lib/receptionist/studio/industries"

export default async function DemoHomePage() {
  await requireDemoAdmin("/demo")
  const result = await listProfiles()
  const labels = Object.fromEntries(industries.map((industry) => [industry.id, industry.label]))
  return (
    <DemoShell crumbs={[{ label: "Demos" }]}>
      {result.ok ? (
        <DemoList demos={result.data} industries={labels} />
      ) : (
        <>
          <div className="dp-pagehead"><h1>Demos</h1></div>
          <p className="dp-note">{result.error}</p>
        </>
      )}
    </DemoShell>
  )
}
