"use client"

import { useEffect, useState } from "react"
import { assets } from "@/lib/assets"

const steps = [
  {
    id: "attach",
    title: "Attach",
    body: "Place the puck on a washer, a food container, a mailbox, or another object with a useful motion.",
    src: assets.onWasher,
    alt: "Conceptual photograph of Sense attached to a washing machine",
    width: 1600,
    height: 900,
  },
  {
    id: "teach-step",
    title: "Teach",
    body: "Say what you want it to notice, then show it the behavior. The demo on this page shows that conversation with scripted logic.",
    src: assets.onPetFood,
    alt: "Conceptual photograph of Sense on a pet food container",
    width: 1200,
    height: 900,
  },
  {
    id: "work",
    title: "Let it work",
    body: "After the pattern is taught, the concept is for the device to recognize the event and send a notification or an authorized action.",
    src: assets.onMailbox,
    alt: "Conceptual photograph of Sense on a mailbox",
    width: 1200,
    height: 900,
  },
] as const

type StepId = (typeof steps)[number]["id"]

export function HowItWorks() {
  const [active, setActive] = useState<StepId>("attach")

  useEffect(() => {
    const update = () => {
      const line = window.innerHeight * 0.42
      let current: StepId = "attach"
      for (const step of steps) {
        const node = document.getElementById(step.id)
        if (!node) continue
        if (node.getBoundingClientRect().top <= line) current = step.id
      }
      setActive(current)
    }

    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [])

  return (
    <section className="section" id="how">
      <div className="wrap">
        <h2>Attach. Teach. Let it work.</h2>
        <p className="section__intro">
          The proposed experience is physical first. The object stays ordinary. Sense is meant to
          learn the motion that matters.
        </p>
        <div className="how">
          <nav className="how-index" aria-label="How it works steps">
            {steps.map((step, index) => (
              <a
                key={step.id}
                href={`#${step.id}`}
                aria-current={active === step.id ? "step" : undefined}
                onClick={() => setActive(step.id)}
              >
                <span>{String(index + 1).padStart(2, "0")}</span>
                {step.title}
              </a>
            ))}
          </nav>
          <div className="beats">
            {steps.map((step) => (
              <article
                key={step.id}
                className={`${active === step.id ? "beat is-active" : "beat"}${step.id === "attach" ? " beat--attach" : ""}`}
                id={step.id}
              >
                <div className="beat__copy">
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </div>
                <figure>
                  <img src={step.src} alt={step.alt} width={step.width} height={step.height} />
                </figure>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
