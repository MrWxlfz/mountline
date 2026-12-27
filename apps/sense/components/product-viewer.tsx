"use client"

import { useRef } from "react"
import { assets } from "@/lib/assets"

export function ProductViewer() {
  const stageRef = useRef<HTMLDivElement>(null)

  const setTilt = (x: number, y: number) => {
    const stage = stageRef.current
    if (!stage) return
    stage.style.setProperty("--tilt-x", String(x))
    stage.style.setProperty("--tilt-y", String(y))
  }

  return (
    <figure className="object-stage">
      <div
        ref={stageRef}
        className="object-stage__plinth"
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
        <img
          src={assets.puckAngle}
          alt="Founder render of the Sense puck, three-quarter view"
          width={524}
          height={416}
        />
      </div>
      <figcaption className="note">Matte enclosure, status light, and USB-C. Founder render of the concept enclosure.</figcaption>
    </figure>
  )
}
