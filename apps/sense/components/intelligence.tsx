"use client"

import { useState } from "react"
import { SensorTrace } from "@/components/sensor-trace"
import { profiles } from "@/lib/demo"

const layers = [
  {
    id: "sense",
    title: "Physical sensing",
    body: "The concept device watches motion on the object it is attached to. It is intended to detect physical events, not to record conversations.",
  },
  {
    id: "recognize",
    title: "Event recognition",
    body: "A taught pattern turns a sample motion trace into a named event, such as a finished wash cycle.",
  },
  {
    id: "reason",
    title: "AI reasoning",
    body: "Planned: a phone or cloud service can add context later. The website does not run a live model.",
  },
  {
    id: "act",
    title: "Actions",
    body: "Notifications and authorized actions are planned. Sensitive actions would need explicit permission.",
  },
] as const

export function Intelligence() {
  const [active, setActive] = useState<(typeof layers)[number]["id"]>("sense")
  const layer = layers.find((item) => item.id === active) ?? layers[0]
  const progress = active === "sense" ? 0.45 : active === "recognize" ? 1 : 1

  return (
    <section className="section" id="intelligence">
      <div className="wrap">
        <h2>From motion to a meaningful event.</h2>
        <p className="section__intro">
          Sense is meant to recognize movement on an object. A vibration pattern can say a cycle
          ended. It does not need a recording of the room.
        </p>
        <div className="intel">
          <div className="layers">
            {layers.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={active === item.id}
                onClick={() => setActive(item.id)}
              >
                <strong>{item.title}</strong>
                <div className="note">{item.id === "reason" || item.id === "act" ? "Planned" : "Concept"}</div>
              </button>
            ))}
          </div>
          <div>
            <SensorTrace
              samples={profiles.washer.samples}
              axis={
                active === "sense"
                  ? profiles.washer.axis
                  : active === "recognize"
                    ? "Recognized example: cycle finished"
                    : "Later reasoning and actions are planned"
              }
              progress={progress}
              active={active !== "sense"}
            />
            <p className="section__intro">{layer.body}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
