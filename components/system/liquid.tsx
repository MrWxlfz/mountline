"use client"

import { useEffect, useRef } from "react"

/** The only gradient. Same three layers and timings as the sign-in aurora. */
export function Liquid({ variant = "hero" }: { variant: "hero" | "band" | "full" }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = ref.current
    if (!node || typeof IntersectionObserver === "undefined") return
    const observer = new IntersectionObserver(([entry]) => {
      node.classList.toggle("is-paused", !entry?.isIntersecting)
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  return (
    <div ref={ref} className="liquid" data-variant={variant} aria-hidden="true">
      <span className="a" />
      <span className="b" />
      <span className="c" />
    </div>
  )
}
