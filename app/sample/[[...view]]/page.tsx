import { notFound, redirect } from "next/navigation"
import { Workspace } from "@/components/mountline/workspace"
import { findCall } from "@/components/mountline/paths"

export const metadata = { title: "Sample call inbox | Mountline", robots: { index: false, follow: false } }

// This route has no tenant, token exchange, server actions or access to call records.
export default async function Sample({ params }: { params: Promise<{ view?: string[] }> }) {
  const { view } = await params
  if (!view) redirect("/sample/overview")
  if (!["overview", "calls"].includes(view[0]) || view.length > 2 || (view[1] && !findCall(view[1]))) notFound()
  return <Workspace />
}
