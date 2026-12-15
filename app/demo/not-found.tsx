import Link from "next/link"
import { requireDemoAdmin } from "@/lib/auth/admin"
import { DemoShell } from "@/components/demo/shell"

export default async function DemoNotFound() {
  await requireDemoAdmin("/demo")
  return (
    <DemoShell current="demos">
      <div className="dp-bar"><h1>That demo isn’t here</h1></div>
      <Link href="/demo" className="dp-btn">Back to demos</Link>
    </DemoShell>
  )
}
