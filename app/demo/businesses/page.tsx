import { requireDemoAdmin } from "@/lib/auth/admin"
import { customerDirectory, customerStorage } from "@/lib/console/customers"
import { DemoShell } from "@/components/demo/shell"
import { Businesses } from "@/components/demo/businesses"

export default async function Directory() {
  await requireDemoAdmin("/demo/businesses")
  const rows = await customerDirectory()
  return (
    <DemoShell crumbs={[{ label: "Businesses" }]}>
      <Businesses rows={rows} mode={customerStorage()} />
    </DemoShell>
  )
}
