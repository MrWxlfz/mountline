"use client"

import { useRef, useState } from "react"
import { assets } from "@/lib/assets"

const views = [
  {
    id: "angle",
    label: "Angle",
    src: assets.puckAngle,
    alt: "Founder render of the Sense puck, three-quarter view",
    caption: "Matte enclosure, status light, and USB-C.",
    width: 524,
    height: 416,
  },
  {
    id: "top",
    label: "Top",
    src: assets.puckTop,
    alt: "Founder render of the Sense puck from above",
    caption: "The wordmark sits on the top face.",
    width: 700,
    height: 543,
  },
] as const

type ViewId = (typeof views)[number]["id"]

export function ProductViewer() {
  const [viewId, setViewId] = useState<ViewId>("angle")
  const stageRef = useRef<HTMLButtonElement>(null)
  const view = views.find((item) => item.id === viewId) ?? views[0]

  const showOtherView = () => {
    setViewId((current) => (current === "angle" ? "top" : "angle"))
  }

  const setTilt = (x: number, y: number) => {
    const stage = stageRef.current
    if (!stage) return
    stage.style.setProperty("--tilt-x", String(x))
    stage.style.setProperty("--tilt-y", String(y))
  }

  return (
    <div className="object-stage">
      <button
        ref={stageRef}
        type="button"
        className="object-stage__plinth"
        aria-label={viewId === "angle" ? "Show the top view" : "Show the angle view"}
        onClick={showOtherView}
        onPointerMove={(event) => {
          if (event.pointerType !== "mouse") return
          if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
          const box = event.currentTarget.getBoundingClientRect()
          const px = (event.clientX - box.left) / box.width - 0.5
          const py = (event.clientY - box.top) / box.height - 0.5
          setTilt(py * -4, px * 5)
        }}
        onPointerLeave={() => setTilt(0, 0)}
      >
        {views.map((item) => (
          <img
            key={item.id}
            className={item.id === viewId ? "is-active" : undefined}
            src={item.src}
            alt=""
            width={item.width}
            height={item.height}
            aria-hidden="true"
          />
        ))}
      </button>
      <div
        className="view-switch"
        role="radiogroup"
        aria-label="Product view"
        onKeyDown={(event) => {
          if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return
          event.preventDefault()
          const index = views.findIndex((item) => item.id === viewId)
          const next =
            event.key === "ArrowRight"
              ? views[(index + 1) % views.length]
              : views[(index - 1 + views.length) % views.length]
          setViewId(next.id)
        }}
      >
        {views.map((item) => (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={viewId === item.id}
            tabIndex={viewId === item.id ? 0 : -1}
            onClick={() => setViewId(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <p className="note">{view.caption} Founder render of the concept enclosure.</p>
    </div>
  )
}
