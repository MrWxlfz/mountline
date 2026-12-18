"use client"

import { Check, Undo2 } from "lucide-react"
import { appCopy } from "@/content/app"
import type { CallRow } from "@/lib/workspaces/model"
import { useCallbacks } from "./workspace-frame"

export function DoneControl({ call, after }: { call: CallRow; after?: () => void }) {
  const { busy, toggle, done, readOnly } = useCallbacks()
  if (readOnly || call.simulated || !call.needsCallback || call.inProgress) return null
  const complete = done(call)
  const label = complete ? appCopy.reopen : appCopy.markDone
  return <button className="finishCall" disabled={busy} aria-busy={busy}
    aria-label={label + " · " + call.caller} onClick={() => toggle(call, after)}>
    {complete ? <Undo2 size={16} /> : <Check size={17} />}{busy ? appCopy.saving : label}
  </button>
}
