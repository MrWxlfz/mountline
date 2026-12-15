import { requireDemoAdmin } from "@/lib/auth/admin"
import { NewDemo } from "@/components/demo/new-demo"
import { DemoShell } from "@/components/demo/shell"
import { industries } from "@/lib/receptionist/studio/industries"

export default async function NewDemoPage() {
  await requireDemoAdmin("/demo/new")
  const options = industries.map((industry) => ({ id: industry.id, label: industry.label }))
  return (
    <DemoShell crumbs={[{ href: "/demo", label: "Demos" }, { label: "New" }]}>
      <div className="dp-pagehead">
        <div>
          <h1>New demo</h1>
          <p>Start with the name and the city. The rest can wait.</p>
        </div>
      </div>
      <NewDemo industries={options} />
    </DemoShell>
  )
}
