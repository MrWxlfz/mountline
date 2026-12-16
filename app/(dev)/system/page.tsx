import { notFound } from "next/navigation"
import { SystemCatalog } from "@/components/system/catalog"

export const dynamic = "force-dynamic"

export default function SystemPage() {
  if (process.env.NODE_ENV === "production") notFound()
  return <SystemCatalog />
}
