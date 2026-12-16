import "@/components/directions/base.css"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { HomeStudy } from "@/components/directions/home"
import { OwnerStudy } from "@/components/directions/owner"

export const dynamic = "force-dynamic"
export const metadata: Metadata = {
  title: "Mountline · Design preview",
  robots: { index: false, follow: false },
}

// This route never accepts an owner slug, credentials or data from the live app.
export default async function Preview({
  params,
}: {
  params: Promise<{ direction: string; view?: string[] }>
}) {
  if (process.env.NODE_ENV !== "development") notFound()
  const { direction, view = [] } = await params
  if (direction !== "daybreak" && direction !== "frequency") notFound()
  if (view.length > 1 || (view.length && view[0] !== "overview")) notFound()
  return (
    <div className={`direction ${direction}`}>
      {view.length ? <OwnerStudy direction={direction} /> : <HomeStudy direction={direction} />}
    </div>
  )
}
