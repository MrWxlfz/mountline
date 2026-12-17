import "@/components/directions/study-art.css"
import "@/components/mountline/base.css"
import type { Metadata, Viewport } from "next"
import { notFound } from "next/navigation"
import { HomeStudy } from "@/components/directions/home"
import { OwnerStudy } from "@/components/directions/owner"
import { Marketing } from "@/components/mountline/marketing"
import { Workspace } from "@/components/mountline/workspace"
import { findCall } from "@/components/mountline/paths"
import { Identity } from "@/components/directions/unified/identity"

export const dynamic = "force-dynamic"
export const metadata: Metadata = {
  title: "Mountline · Design preview",
  robots: { index: false, follow: false },
}

type PreviewProps = {
  params: Promise<{ direction: string; view?: string[] }>
}

export async function generateViewport({ params }: PreviewProps): Promise<Viewport> {
  const { direction, view = [] } = await params
  if (direction === "unified" && (!view.length || view[0] === "sam")) {
    return { colorScheme: "light", themeColor: "#fffcfb" }
  }
  return {}
}

// This route never accepts an owner slug, credentials or data from the live app.
export default async function Preview({ params }: PreviewProps) {
  if (process.env.NODE_ENV !== "development") notFound()
  const { direction, view = [] } = await params
  if (direction === "unified") {
    if (view.length === 1 && view[0] === "id") return <Identity />
    if (!view.length || (view.length === 1 && view[0] === "sam")) return <Marketing preview sam={view[0] === "sam"} />
    const workspace = view[0] === "overview" || view[0] === "calls"
    if (workspace && (view.length === 1 || (view.length === 2 && findCall(view[1])))) return <Workspace />
    notFound()
  }
  if (direction !== "daybreak" && direction !== "frequency") notFound()
  if (view.length > 1 || (view.length && view[0] !== "overview")) notFound()
  return (
    <div className={`direction ${direction}`}>
      {view.length ? <OwnerStudy direction={direction} /> : <HomeStudy direction={direction} />}
    </div>
  )
}
