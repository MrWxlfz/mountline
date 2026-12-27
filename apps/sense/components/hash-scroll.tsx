"use client"

import { useEffect } from "react"

function hashId() {
  return decodeURIComponent(window.location.hash.replace(/^#/, ""))
}

function scrollToHash(behavior: ScrollBehavior) {
  const id = hashId()
  if (!id) return false
  const node = document.getElementById(id)
  if (!node) return false
  const margin = Number.parseFloat(getComputedStyle(node).scrollMarginTop) || 0
  const top = Math.max(0, node.getBoundingClientRect().top + window.scrollY - margin)
  window.scrollTo({ top, behavior })
  return true
}

function imagesReady() {
  return Promise.all(
    [...document.images].map((image) =>
      image.complete
        ? Promise.resolve()
        : new Promise<void>((resolve) => {
            image.addEventListener("load", () => resolve(), { once: true })
            image.addEventListener("error", () => resolve(), { once: true })
          }),
    ),
  )
}

function targetMetrics() {
  const id = hashId()
  const node = id ? document.getElementById(id) : null
  if (!node) return null
  const margin = Number.parseFloat(getComputedStyle(node).scrollMarginTop) || 0
  return {
    top: node.getBoundingClientRect().top,
    offset: node.getBoundingClientRect().top + window.scrollY,
    height: document.documentElement.scrollHeight,
    margin,
  }
}

function targetSettled() {
  const metrics = targetMetrics()
  if (!metrics) return false
  return Math.abs(metrics.top - metrics.margin) < 4
}

export function HashScroll() {
  useEffect(() => {
    let cancelled = false
    let userMoved = false
    let settleId = 0
    let watchId = 0
    let observer: ResizeObserver | null = null

    const stopWatching = () => {
      observer?.disconnect()
      observer = null
    }

    const markUser = () => {
      userMoved = true
      stopWatching()
    }

    const settle = async () => {
      if (!hashId() || userMoved) return
      const id = ++settleId
      if (document.fonts?.ready) await document.fonts.ready
      await imagesReady()
      if (cancelled || userMoved || id !== settleId) return

      let lastOffset = -1
      let lastHeight = -1
      let stable = 0
      const started = performance.now()

      while (performance.now() - started < 2800) {
        if (cancelled || userMoved || id !== settleId) return
        scrollToHash("instant")
        await new Promise<void>((resolve) => {
          window.requestAnimationFrame(() => resolve())
        })
        const metrics = targetMetrics()
        if (!metrics) {
          await new Promise<void>((resolve) => {
            window.setTimeout(resolve, 40)
          })
          continue
        }
        const unchanged = metrics.offset === lastOffset && metrics.height === lastHeight
        if (targetSettled() && unchanged) {
          stable += 1
          if (stable >= 8) return
        } else {
          stable = 0
        }
        lastOffset = metrics.offset
        lastHeight = metrics.height
        await new Promise<void>((resolve) => {
          window.setTimeout(resolve, 40)
        })
      }
      if (id === settleId) stopWatching()
    }

    const watchLayout = () => {
      stopWatching()
      const id = ++watchId
      observer = new ResizeObserver(() => {
        if (!userMoved) void settle()
      })
      observer.observe(document.documentElement)
      window.setTimeout(() => {
        if (!userMoved && id === watchId) stopWatching()
      }, 3000)
    }

    const onHashChange = () => {
      userMoved = false
      watchLayout()
      scrollToHash(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth")
      void settle()
    }

    watchLayout()
    window.addEventListener("wheel", markUser, { passive: true })
    window.addEventListener("touchmove", markUser, { passive: true })
    window.addEventListener("pointerdown", markUser, { passive: true })
    window.addEventListener("keydown", markUser)
    window.addEventListener("hashchange", onHashChange)
    void settle()
    const onLoad = () => {
      if (!userMoved) void settle()
    }
    window.addEventListener("load", onLoad)

    return () => {
      cancelled = true
      stopWatching()
      window.removeEventListener("wheel", markUser)
      window.removeEventListener("touchmove", markUser)
      window.removeEventListener("pointerdown", markUser)
      window.removeEventListener("keydown", markUser)
      window.removeEventListener("hashchange", onHashChange)
      window.removeEventListener("load", onLoad)
    }
  }, [])

  return null
}
