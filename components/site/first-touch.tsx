"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"

const fields = ["utm_source", "utm_medium", "utm_campaign", "landing", "page"] as const
const key = "mountline-first-touch"

export function FirstTouch() {
  const path = usePathname()
  useEffect(() => {
    if (path.startsWith("/inquiry/")) return
    const query = new URLSearchParams(location.search)
    const first = new URLSearchParams()
    first.set("landing", location.pathname)
    for (const name of fields) {
      if (name.startsWith("utm_")) first.set(name, query.get(name)?.trim().toLowerCase().slice(0, 150) ?? "")
    }
    let source = first
    try {
      const previous = sessionStorage.getItem(key)
      if (previous) source = new URLSearchParams(previous)
      else sessionStorage.setItem(key, first.toString())
    } catch { /* Private browsing can disable storage. Keep attribution for this page. */ }
    for (const name of fields) {
      const field = document.querySelector<HTMLInputElement>(`#sam-request input[name="${name}"]`)
      if (field) field.value = name === "page" ? location.pathname : source.get(name) ?? ""
    }
  }, [path])
  return null
}

export function SourceFields() {
  return fields.map(name => <input key={name} type="hidden" name={name} />)
}
