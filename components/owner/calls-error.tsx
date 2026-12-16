"use client"

import { useRouter } from "next/navigation"
import { appCopy } from "@/content/app"
import { ErrorState } from "@/components/system/feedback"

export function CallsError() {
  const router = useRouter()
  return <ErrorState title={appCopy.couldntLoad} body={appCopy.tryAgain} retry={() => router.refresh()} />
}
