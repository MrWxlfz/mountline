"use client"

import { useState } from "react"
import { assets } from "@/lib/assets"

const details = [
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
] as const

type DetailId = (typeof details)[number]["id"]

export function PortDetail() {
  const [active, setActive] = useState<DetailId>("port")
  const detail = details.find((item) => item.id === active) ?? details[0]

  return (
    <figure className="material-detail">
      <div className={`material-detail__frame is-${active}`}>
        <div
          className="material-detail__object"
          onPointerMove={(event) => {
            if (event.pointerType !== "mouse") return
            const box = event.currentTarget.getBoundingClientRect()
            const y = (event.clientY - box.top) / box.height
            setActive(y < 0.48 ? "light" : "port")
          }}
        >
          <img
            src={assets.puckPort}
            alt="Founder render close-up of the Sense USB-C port and status light"
            width={968}
            height={439}
          />
          <span className="material-detail__mark material-detail__mark--light" aria-hidden="true" />
          <span className="material-detail__mark material-detail__mark--port" aria-hidden="true" />
          <button
            className="material-detail__hit material-detail__hit--light"
            type="button"
            tabIndex={-1}
            aria-label="Inspect the status light"
            aria-pressed={active === "light"}
            onClick={() => setActive("light")}
          />
          <button
            className="material-detail__hit material-detail__hit--port"
            type="button"
            tabIndex={-1}
            aria-label="Inspect the USB-C port"
            aria-pressed={active === "port"}
            onClick={() => setActive("port")}
          />
        </div>
      </div>
      <div className="detail-switch" role="radiogroup" aria-label="Enclosure detail">
        {details.map((item) => (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={active === item.id}
            tabIndex={active === item.id ? 0 : -1}
            onClick={() => setActive(item.id)}
            onKeyDown={(event) => {
              if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return
              event.preventDefault()
              setActive(item.id === "light" ? "port" : "light")
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
      <figcaption className="note">{detail.note} Founder render.</figcaption>
    </figure>
  )
}
