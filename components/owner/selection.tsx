"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { Sheet } from "@/components/mountline/shared"
import { useMedia } from "@/components/mountline/appearance"
import { appCopy } from "@/content/app"
import type { CallRow, WorkspaceView } from "@/lib/workspaces/model"
import { CallReader } from "./call-reader"

export function useCallSelection(view: WorkspaceView, overview: boolean, deepId?: string) {
  const query = useSearchParams()
  const router = useRouter()
  const phone = useMedia("(max-width: 1000px)")
  const modal = overview || phone
  const id = query.get("detail") ?? deepId
  const selected = view.calls.find(call => call.id === id) ?? (view.access.kind === "demo" && view.examples.find(call => call.id === id))
  function select(call: CallRow) {
    const url = new URL(location.href)
    url.searchParams.set("detail", call.id)
    if (modal) history.pushState({ callSheet: true }, "", url)
    else history.replaceState(null, "", url)
  }
  function clear() {
    if (deepId) router.replace(view.base + "/calls", { scroll: false })
    else if (id) {
      const url = new URL(location.href)
      url.searchParams.delete("detail")
      history.replaceState(null, "", url)
    }
  }
  function dismiss() {
    if (history.state?.callSheet) history.back()
    else clear()
  }
  const sheet = modal && selected ? <Sheet title={appCopy.detail} dismiss={dismiss}>
    <CallReader key={selected.id} call={selected} dismiss={dismiss} demo={view.access.kind === "demo"} />
  </Sheet> : null
  return { select, clear, selected, sheet, modal }
}
