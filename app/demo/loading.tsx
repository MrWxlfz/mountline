"use client"

import { Wordmark } from "@/components/brand/wordmark"
import { useAppearance } from "@/components/mountline/appearance"

export default function Loading() {
  const { preference, dark } = useAppearance()
  return (
    <main className="mc direction uApp mc-loading" aria-busy="true" data-preference={preference} data-dark={dark}>
      <div className="mc-caption" role="status"><Wordmark />Opening console…</div>
      <div/><div/><div/>
    </main>
  )
}
