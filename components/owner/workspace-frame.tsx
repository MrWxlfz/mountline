"use client"

import { usePathname } from "next/navigation"
import Link from "next/link"
import { createContext, useContext, useState, useEffect, useTransition } from "react"
import { House, Inbox, AudioLines, Settings2, Headphones, ChevronRight, X } from "lucide-react"
import { Wordmark } from "@/components/brand/wordmark"
import { Appearance, useAppearance } from "@/components/mountline/appearance"
import { appCopy as copy } from "@/content/app"
import type { CallRow, WorkspaceView } from "@/lib/workspaces/model"
import { dismissOwnerTour, OwnerOnboarding, useOwnerTour } from "./onboarding"

type Update = (id: string, done: boolean) => Promise<{ ok: true; doneIds: string[] } | { ok: false; error: string }>
type Changes = { readOnly: boolean; busy: boolean; toggle: (call: CallRow, after?: () => void) => void; done: (call: CallRow) => boolean; error: string }
const CallContext = createContext<Changes | null>(null)
export function useCallbacks() {
  const actions = useContext(CallContext)
  if (!actions) throw new Error("Callback controls need an authenticated workspace.")
  return actions
}

export function workspaceLabel(view: WorkspaceView) {
  if (view.previewExit) return "Demo · Read-only preview"
  if (view.access.kind === "demo") return view.access.review ? copy.review : copy.demoWorkspace
  return view.access.kind === "trial" ? copy.trialWorkspace : copy.productionWorkspace
}

export function WorkspaceFrame({ view, children, update }: { view: WorkspaceView; children: React.ReactNode; update?: Update }) {
  const path = usePathname()
  const { preference, dark } = useAppearance()
  const tour = useOwnerTour(view.slug)
  const [busy, start] = useTransition()
  const [notice, notify] = useState<{ call: CallRow; completed: boolean } | null>(null)
  const [error, setError] = useState("")
  const done = (call: CallRow) => !call.simulated && view.doneIds.includes(call.id)
  const badge = view.waiting ?? view.callbacks.length
  const { base, owner } = view
  const name = owner || view.shop
  const initials = name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("")
  const items = [
    { href: base, label: copy.tabs.overview, Icon: House },
    { href: base + "/calls", label: copy.tabs.calls, Icon: Inbox, count: badge },
    { href: base + "/receptionist", label: copy.tabs.receptionist, Icon: AudioLines },
    { href: base + "/settings", label: copy.tabs.settings, Icon: Settings2 },
  ]
  const preferences = path.startsWith(base + "/settings") || path.startsWith(base + "/receptionist")
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => notify(null), 6000)
    return () => clearTimeout(timer)
  }, [notice])
  function toggle(call: CallRow, after?: () => void) {
    if (!update || busy || call.simulated || !call.needsCallback || call.inProgress) return
    setError("")
    notify(null)
    const completed = !done(call)
    start(async () => {
      try {
        const result = await update(call.id, completed)
        if (!result.ok) { setError(result.error); return }
        notify({ call, completed })
        after?.()
      } catch { setError(copy.failedUpdate) }
    })
  }
  return <div className="direction unified uApp" data-preference={preference} data-dark={dark}>
    <div className="ownerApp clientProduct">
      <a className="jump" href="#workspace">{copy.skip}</a>
      <header className="ownerHead">
        <Link className="brandLink" aria-label="Mountline" href={base}><Wordmark /></Link>
        <div className="workspaceName"><span><Headphones size={18} /></span><div><b>{view.shop}</b><small>{workspaceLabel(view)}</small></div></div>
        <nav className="ownerTabs" aria-label="Workspace">
          {(view.previewExit ? [...items.slice(0, 2), { href:view.previewExit,label:"Exit preview",Icon:ChevronRight,count:0 }] : items).map(({ href, label, Icon, count }) => <Link key={href} href={href} prefetch={false}
            aria-current={href!==view.previewExit && (path === href || (href !== base && path.startsWith(href + "/"))) ? "page" : undefined}>
            <Icon />{label}{Boolean(count) && <span aria-label={count + " callbacks"}>{count}</span>}
          </Link>)}
        </nav>
        <div className="accountZone"><span>{workspaceLabel(view)}</span>
          <Link href={view.previewExit ?? base + "/settings"} className="profileCircle" aria-label={view.previewExit ? "Exit preview" : copy.account}>{initials}</Link>
        </div>
        <div className="railEnd"><Appearance />
          <Link href={view.previewExit ?? base + "/settings"}><span className="profileCircle">{initials}</span>{name}<ChevronRight size={16} /></Link>
        </div>
      </header>
      <CallContext.Provider value={{ readOnly: !update, busy, toggle, done, error }}>
        <main id="workspace" tabIndex={-1}>
          {preferences ? <div className="clientPreferences">{children}</div> : children}
        </main>
        {(notice || error) && <div className="updateToast" role={error ? "alert" : "status"}>
          {error || (notice && <><span>{notice.call.caller} · {notice.completed ? copy.done : copy.reopened}</span>
            <button onClick={() => toggle(notice.call)} disabled={busy}>{copy.undo}</button></>)}
          <button aria-label={copy.dismiss} onClick={() => { notify(null); setError("") }}><X size={17} /></button>
        </div>}
      </CallContext.Provider>
      {update && tour && view.access.kind === "demo" && <OwnerOnboarding slug={view.slug} owner={view.owner} shop={view.shop} onDone={() => dismissOwnerTour(view.slug)} />}
    </div>
  </div>
}
