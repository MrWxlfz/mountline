"use client"

import { useSyncExternalStore } from "react"
import { Monitor, Moon, Sun } from "lucide-react"

const preferenceKey = "mountline.product.appearance"
const eventName = "mountline-appearance"
const modes = ["system", "light", "dark"] as const
type Mode = (typeof modes)[number]
let temporary: Mode | undefined

function read(): Mode {
  if (temporary) return temporary
  try {
    const saved = localStorage.getItem(preferenceKey)
    if (saved === "dark" || saved === "light") return saved
  } catch { /* Storage can be blocked in private browsing. */ }
  return "system"
}

function listen(refresh: () => void) {
  window.addEventListener(eventName, refresh)
  window.addEventListener("storage", refresh)
  return () => {
    window.removeEventListener(eventName, refresh)
    window.removeEventListener("storage", refresh)
  }
}

function change(next: Mode) {
  try {
    localStorage.setItem(preferenceKey, next)
    temporary = undefined
  } catch { temporary = next }
  window.dispatchEvent(new Event(eventName))
}

export function useMedia(query: string) {
  return useSyncExternalStore((refresh) => {
    const media = matchMedia(query)
    media.addEventListener("change", refresh)
    return () => media.removeEventListener("change", refresh)
  }, () => matchMedia(query).matches, () => false)
}

export function useAppearance() {
  const preference = useSyncExternalStore(listen, read, () => "system" as const)
  const dark = useMedia("(prefers-color-scheme: dark)")
  return { preference, dark: preference === "system" ? dark : preference === "dark" }
}

export function Appearance() {
  const { preference } = useAppearance()
  return <div role="group" className="appearance" aria-label="Appearance">
    {modes.map((mode, i) => {
      const Icon = [Monitor, Sun, Moon][i]
      const label = ["System", "Light", "Dark"][i]
      return <button key={mode} aria-label={label} title={label} aria-pressed={mode === preference} onClick={() => change(mode)}>
        <Icon size={17} /><span>{label}</span>
      </button>
    })}
  </div>
}
