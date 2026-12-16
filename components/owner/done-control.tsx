"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { setOwnerLead } from "@/app/o/actions"
import { appCopy } from "@/content/app"

export function DoneControl({ slug, id, done }: { slug: string; id: string; done: boolean }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  return (
    <button
      className="btn"
      data-variant="secondary"
      data-size="md"
      type="button"
      disabled={pending}
      onClick={() => start(async () => {
        await setOwnerLead(slug, id, !done)
        router.refresh()
      })}
    >
      {done ? appCopy.notDone : appCopy.markDone}
    </button>
  )
}
