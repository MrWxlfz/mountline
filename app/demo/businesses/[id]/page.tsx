import { scheduleDelivery } from "@/lib/customer/mail"
import { requireDemoAdmin } from "@/lib/auth/admin"
import { customerEnabled, customerDirectory, customerStorage } from "@/lib/console/customers"
import { rpc } from "@/lib/customer/runtime"
import { notFound } from "next/navigation"
import { DemoShell } from "@/components/demo/shell"
import { Manage } from "./manage"

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await requireDemoAdmin("/demo/businesses/" + id)
  if (!customerEnabled()) notFound()
  const row = (await customerDirectory()).find((c) => c.id === id)
  if (!row) notFound()
  const detail = await rpc("customer_detail", { wid: id })
  scheduleDelivery()
  return (
    <DemoShell crumbs={[{ href: "/demo/businesses", label: "Businesses" }, { label: row.business_name }]}>
      <Manage row={row} detail={detail} staging={customerStorage() !== "production"} />
    </DemoShell>
  )
}
