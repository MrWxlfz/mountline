"use client"

import { useState } from "react"
import { assets } from "@/lib/assets"

const nodes = [
  { id: "matter", label: "Matter", x: 92, y: 58, lx: 78, ly: 28, anchor: "end", note: "A later Matter path is planned. Sense is not a certified Matter device." },
  { id: "apple", label: "Apple Home", x: 368, y: 58, lx: 382, ly: 28, anchor: "start", note: "Apple Home support is planned. There is no endorsement or current integration." },
  { id: "alexa", label: "Alexa", x: 48, y: 158, lx: 48, ly: 188, anchor: "middle", note: "Alexa support is planned. Nothing on this site talks to Alexa." },
  { id: "google", label: "Google Home", x: 412, y: 158, lx: 412, ly: 188, anchor: "middle", note: "Google Home support is planned. There is no current connection." },
  { id: "hass", label: "Home Assistant", x: 118, y: 262, lx: 118, ly: 292, anchor: "middle", note: "A Home Assistant path is planned for later local control." },
  { id: "ifttt", label: "IFTTT", x: 342, y: 262, lx: 342, ly: 292, anchor: "middle", note: "IFTTT and third-party APIs are planned. No public API is available here." },
] as const

type NodeId = (typeof nodes)[number]["id"]

export function EcosystemMap() {
  const [active, setActive] = useState<NodeId>("matter")
  const node = nodes.find((item) => item.id === active) ?? nodes[0]

  return (
    <div className="eco">
      <div className="eco-map">
        <div className="eco-map__stage">
          <svg viewBox="0 0 460 320" role="img" aria-label="Diagram of planned integrations around Sense">
            {nodes.map((item) => {
              const selected = item.id === active
              return (
                <g
                  key={item.id}
                  className="eco-node"
                  role="button"
                  tabIndex={0}
                  aria-pressed={selected}
                  aria-label={`${item.label}, planned`}
                  onClick={() => setActive(item.id)}
                  onKeyDown={(event) => {
                    if (event.key !== "Enter" && event.key !== " ") return
                    event.preventDefault()
                    setActive(item.id)
                  }}
                >
                  <line
                    x1="230"
                    y1="150"
                    x2={item.x}
                    y2={item.y}
                    stroke={selected ? "var(--brass)" : "var(--metal)"}
                    strokeWidth={selected ? 1.6 : 1}
                  />
                  <circle
                    cx={item.x}
                    cy={item.y}
                    r={selected ? 10 : 8}
                    fill={selected ? "var(--ivory)" : "var(--ceramic)"}
                    stroke={selected ? "var(--brass)" : "var(--metal)"}
                  />
                  <text
                    x={item.lx}
                    y={item.ly}
                    textAnchor={item.anchor}
                    fill="var(--graphite)"
                    fontSize="12"
                  >
                    {item.label}
                  </text>
                </g>
              )
            })}
          </svg>
          <img
            className="eco-map__puck"
            src={assets.puckTop}
            alt=""
            width={700}
            height={543}
          />
        </div>
        <div className="eco-switch" role="radiogroup" aria-label="Planned integration">
          {nodes.map((item) => (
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
                const index = nodes.findIndex((entry) => entry.id === active)
                const next =
                  event.key === "ArrowRight"
                    ? nodes[(index + 1) % nodes.length]
                    : nodes[(index - 1 + nodes.length) % nodes.length]
                setActive(next.id)
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p>
          The intended path is local event recognition first, then an authorized handoff to a
          phone, a home system, or an API. Compatibility is a future goal, not a current
          claim.
        </p>
        <p className="section__intro">{node.note}</p>
        <p className="planned">Planned integrations · not available</p>
      </div>
    </div>
  )
}
