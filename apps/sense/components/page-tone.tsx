"use client"

import { useEffect } from "react"

function clamp(value: number) {
  return Math.min(1, Math.max(0, value))
}

function smooth(value: number) {
  return value * value * (3 - 2 * value)
}

export function PageTone() {
  useEffect(() => {
    const header = document.querySelector(".site-header")
    const design = document.getElementById("design")
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    let frame = 0

    const update = () => {
      frame = 0
      if (!design) return
      const rect = design.getBoundingClientRect()
      const view = window.innerHeight
      const enter = reduce.matches ? (rect.top < view * 0.55 ? 1 : 0) : clamp((view * 0.72 - rect.top) / (view * 0.42))
      const leave = reduce.matches ? (rect.bottom < view * 0.45 ? 1 : 0) : clamp((view * 0.42 - rect.bottom) / (view * 0.36))
      const dark = reduce.matches ? clamp(enter - leave) : smooth(clamp(enter - leave))
      const night = dark > 0.58
      document.documentElement.style.setProperty("--page-dark", dark.toFixed(4))
      document.documentElement.dataset.tone = night ? "dark" : "light"
      header?.classList.toggle("is-dark", night)
      document.documentElement.style.colorScheme = night ? "dark" : "light"
    }

    const onScroll = () => {
      if (frame) return
      frame = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    reduce.addEventListener("change", onScroll)
    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      reduce.removeEventListener("change", onScroll)
      document.documentElement.style.removeProperty("--page-dark")
      delete document.documentElement.dataset.tone
      document.documentElement.style.colorScheme = ""
      header?.classList.remove("is-dark")
    }
  }, [])

  return null
}
