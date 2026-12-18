"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { appCopy } from "@/content/app"
import { useAppearance } from "@/components/mountline/appearance"
import { Ridge } from "@/components/mountline/ridge"
import type { WorkspaceView } from "@/lib/workspaces/model"

export function StatusCard({ view, compact = false }: { view: WorkspaceView; compact?: boolean }) {
  const [presence, setPresence] = useState<WorkspaceView["presence"] | null>(view.presence)
  const router = useRouter()
  const { dark } = useAppearance()
  const url = view.base + "/live"
  useEffect(() => {
    if (view.previewExit) return
    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout>
    async function tick() {
      if (controller.signal.aborted) return
      try {
        if (document.hidden) return
        const response = await fetch(url, { cache: "no-store", signal: controller.signal })
        if (response.status === 401) { window.location.replace(view.base); return }
        if (!response.ok) throw new Error()
        const body = await response.json()
        if (!controller.signal.aborted) {
          setPresence(body.presence ?? null)
          if ((view.access.kind!=="demo" && body.latest!==view.latest) || Boolean(body.live) !== Boolean(view.live)) router.refresh()
        }
      } catch { if (!controller.signal.aborted) setPresence(null) }
      finally { if (!controller.signal.aborted) timer = setTimeout(tick, 3000) }
    }
    void tick()
    return () => { controller.abort(); clearTimeout(timer) }
  }, [url, view.live, view.base, view.previewExit, view.latest,view.access.kind,router])
  const active = presence?.state === "answering" || presence?.state === "call"
  const label = <><span className="stateLight" data-paused={!active} />{presence?.label || appCopy.statusError}</>
  return <Link href={view.previewExit ?? view.base + "/receptionist"} className={compact ? "lineStatus" : "samState"} aria-live="polite" title={presence?.detail}>
    {compact ? <><Ridge ink={!dark} stage={active ? 1 : 2} /><span>{label}</span><small>{appCopy.tabs.receptionist}<ChevronRight size={14} /></small></> : <>{label}<ChevronRight size={16} /></>}
  </Link>
}
