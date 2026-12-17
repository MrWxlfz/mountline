"use client"

import { Wordmark } from "@/components/brand/wordmark"
import { useAppearance } from "@/components/mountline/appearance"
import { appCopy } from "@/content/app"

export default function OwnerLoading() {
  const { preference, dark } = useAppearance()
  return <div className="direction unified uApp" data-preference={preference} data-dark={dark}>
    <div className="ownerApp clientProduct clientLoading" role="status">
      <div><Wordmark /><p>{appCopy.loading}</p>
        <div className="skeleton" /><div className="skeleton" /><div className="skeleton" />
      </div>
    </div>
  </div>
}
