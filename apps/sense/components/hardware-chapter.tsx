"use client"

import { useEffect, useRef, useState } from "react"
import { PortDetail } from "@/components/port-detail"
import { assets } from "@/lib/assets"

const beats = [
  {
    id: "light",
    label: "Status light",
    note: "A small light on the top face. Concept hardware, not a shipping indicator.",
  },
  {
    id: "port",
    label: "USB-C",
    note: "The proposed charging and wired connection. No cable or runtime is specified.",
  },
  {
    id: "mount",
    label: "Removable mount",
    note: "The concept is meant to move from one object to another. The mount is proposed, not a tested attachment.",
  },
  {
    id: "internals",
    label: "Internals",
    note: "The layers below are a conceptual exploded view, not a PCB design.",
  },
] as const

function phaseFor(progress: number) {
  if (progress < 0.22) return 1
  if (progress < 0.46) return 2
  if (progress < 0.7) return 3
  return 4
}

export function HardwareChapter() {
  const trackRef = useRef<HTMLDivElement>(null)
  const [phase, setPhase] = useState(1)

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    const narrow = window.matchMedia("(max-width: 900px)")
    let frame = 0

    const update = () => {
      frame = 0
      if (reduce.matches || narrow.matches) {
        setPhase(4)
        track.style.setProperty("--hw", "0")
        track.dataset.static = "true"
        return
      }
      track.dataset.static = "false"
      const rect = track.getBoundingClientRect()
      const travel = Math.max(1, rect.height - window.innerHeight)
      const next = Math.min(1, Math.max(0, -rect.top / travel))
      setPhase(phaseFor(next))
      track.style.setProperty("--hw", next.toFixed(4))
    }

    const onScroll = () => {
      if (frame) return
      frame = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    reduce.addEventListener("change", onScroll)
    narrow.addEventListener("change", onScroll)
    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      reduce.removeEventListener("change", onScroll)
      narrow.removeEventListener("change", onScroll)
    }
  }, [])

  return (
    <>
    <div className="tone-bridge tone-bridge--in" aria-hidden="true" />
    <section className="chapter-dark" id="design" data-tone="dark">
      <div className="hardware-track" ref={trackRef} data-phase={phase}>
        <div className="hardware-stage wrap">
          <div className="hardware-stage__copy">
            <p className="status">Concept enclosure</p>
            <h2>A small object, meant to move.</h2>
            <p className="section__intro">
              The proposed enclosure is a matte-white puck, about 38&nbsp;mm across and 10&nbsp;mm
              thick, with a status light, USB-C, and a removable mount. These are concept dimensions,
              not verified production specifications.
            </p>
          </div>
          <div className="hardware-stage__object">
            <img
              className="hardware-stage__angle"
              src={assets.puckAngle}
              alt="Founder render of the Sense puck"
              width={524}
              height={416}
            />
          </div>
          <ol className="hardware-beats">
            {beats.map((beat, index) => (
              <li
                key={beat.id}
                className={phase === index + 1 ? "is-current" : undefined}
              >
                <span>{beat.label}</span>
                <p>{beat.note}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="wrap hardware-detail">
        <PortDetail />
      </div>
      <div className="wrap">
        <p className="section__intro">
          The architecture is intended to be compact, reusable, privacy-conscious, and low-power.
          Battery runtime, waterproofing, and price are not specified.
        </p>
      </div>
    </section>
    <div className="tone-bridge tone-bridge--out" aria-hidden="true" />
    </>
  )
}
