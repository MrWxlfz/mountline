"use client"

import { FormEvent, useEffect, useMemo, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { ThinkingLoader } from "@/components/affect/thinking-loader"
import { NotificationStack } from "@/components/affect/notification-stack"
import { SensorTrace } from "@/components/sensor-trace"
import {
  interpretTask,
  isDemoStep,
  isSenseObject,
  objects,
  profiles,
  type DemoStep,
  type SenseObject,
} from "@/lib/demo"

type Message = { id: string; from: "sense" | "you"; text: string }

const learnPhases = [
  "Reading the sample motion",
  "Comparing the taught pattern",
  "Checking the example event",
]

export function ConceptDemo() {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const objectParam = params.get("object")
  const stepParam = params.get("step")
  const object: SenseObject = isSenseObject(objectParam) ? objectParam : "washer"
  const step: DemoStep = isDemoStep(stepParam) ? stepParam : "choose"
  const profile = profiles[object]

  const [draft, setDraft] = useState("")
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "hello",
      from: "sense",
      text: "Choose an object, then tell me what you want it to learn. This conversation is scripted for the concept demo.",
    },
  ])
  const [progress, setProgress] = useState(step === "learn" || step === "detect" || step === "notify" ? 1 : 0)
  const [learned, setLearned] = useState<Partial<Record<SenseObject, string>>>({})

  const setDemoState = (nextObject: SenseObject, nextStep: DemoStep) => {
    const next = new URLSearchParams(params.toString())
    next.set("object", nextObject)
    next.set("step", nextStep)
    router.replace(`${pathname}?${next.toString()}#demo`, { scroll: false })
  }

  useEffect(() => {
    if (step !== "learn") return
    const started = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const value = Math.min(1, (now - started) / 2200)
      setProgress(value)
      if (value < 1) raf = requestAnimationFrame(tick)
      else setDemoState(object, "detect")
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // The learning timer should restart only when the step or object changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, object])

  const chooseObject = (next: SenseObject) => {
    setMessages([
      {
        id: `moved-${next}`,
        from: "sense",
        text: learned[next]
          ? `Sense is on the ${profiles[next].name.toLowerCase()} again. It already learned “${learned[next]}” in this demo.`
          : `Sense is on the ${profiles[next].name.toLowerCase()}. What should it learn?`,
      },
    ])
    setDraft("")
    setProgress(0)
    setDemoState(next, learned[next] ? "detect" : "teach")
  }

  const submitTask = (event: FormEvent) => {
    event.preventDefault()
    const task = draft.trim() || profile.prompt
    const result = interpretTask(object, task)
    setMessages((current) => [
      ...current,
      { id: `you-${current.length}`, from: "you", text: task },
      { id: `sense-${current.length}`, from: "sense", text: result.reply },
    ])
    if (result.accepted) {
      setLearned((current) => ({ ...current, [object]: task }))
      setDemoState(object, "demonstrate")
    }
    setDraft("")
  }

  const notices = useMemo(() => {
    if (step !== "notify") return []
    return [
      {
        id: `${object}-event`,
        badge: "Simulated",
        title: profile.notification,
        text: "Example notification from the concept demo. Not a live device alert.",
      },
    ]
  }, [object, profile.notification, step])

  return (
    <section className="section" id="demo">
      <div className="wrap">
        <p className="status">Interactive concept demo</p>
        <h2>Teach one object. Then move the puck.</h2>
        <p className="section__intro">
          Choose a household object, assign Sense a task in conversation, and watch labeled sample
          sensor data become an example event. Nothing here is a live model or a real sensor reading.
        </p>

        <div
          className="object-switch"
          role="radiogroup"
          aria-label="Object for Sense"
          onKeyDown={(event) => {
            if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return
            event.preventDefault()
            const index = objects.indexOf(object)
            const next = event.key === "ArrowRight"
              ? objects[(index + 1) % objects.length]
              : objects[(index - 1 + objects.length) % objects.length]
            chooseObject(next)
          }}
        >
          {objects.map((id) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={object === id}
              tabIndex={object === id ? 0 : -1}
              onClick={() => chooseObject(id)}
            >
              {profiles[id].name}
            </button>
          ))}
        </div>

        <div className="demo">
          <div>
            <figure className="demo-stage">
              <img src={profile.image} alt={profile.imageAlt} width={1200} height={900} />
            </figure>
            <p className="note">Conceptual photograph. The puck is shown at illustrative scale.</p>
            <SensorTrace
              samples={profile.samples}
              axis={profile.axis}
              progress={step === "learn" ? Math.max(progress, 0.08) : step === "demonstrate" ? 0.45 : 1}
              active={step === "learn" || step === "detect" || step === "notify"}
            />
            {step === "learn" && (
              <div className="progress" aria-hidden="true">
                <span style={{ transform: `scaleX(${progress})` }} />
              </div>
            )}
          </div>

          <div className="panel">
            <div className="thread" aria-live="polite">
              {messages.map((message) => (
                <p key={message.id} className={`bubble ${message.from === "sense" ? "bubble--sense" : ""}`}>
                  {message.text}
                </p>
              ))}
            </div>

            {(step === "choose" || step === "teach" || step === "demonstrate") && (
              <form className="composer" onSubmit={submitTask}>
                <label className="skip" htmlFor="sense-task">
                  Task for Sense
                </label>
                <input
                  id="sense-task"
                  name="task"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder={profile.prompt}
                  autoComplete="off"
                />
                <button className="btn" type="submit">
                  Teach Sense
                </button>
              </form>
            )}

            {step === "demonstrate" && (
                  <p style={{ marginTop: 16 }}>
                    <button
                      className="btn"
                      type="button"
                      onClick={() => {
                        setProgress(0)
                        setDemoState(object, "learn")
                      }}
                    >
                      Demonstrate the motion
                    </button>
                  </p>
            )}

            {step === "learn" && (
              <div style={{ marginTop: 16 }}>
                <ThinkingLoader
                  phases={learnPhases}
                  variant="plain"
                  done={progress >= 1}
                  doneLabel="Sample pattern learned"
                />
                <p className="note">Learning progress uses scripted demonstration timing.</p>
              </div>
            )}

            {(step === "detect" || step === "notify") && (
              <div style={{ marginTop: 16 }}>
                <p>
                  Example detected event: <strong>{profile.event}</strong>
                </p>
                {step === "notify" && (
                  <div className="notice-slot">
                    <NotificationStack notices={notices} />
                  </div>
                )}
                {step === "detect" && (
                  <p style={{ marginTop: 16 }}>
                    <button className="btn" type="button" onClick={() => setDemoState(object, "notify")}>
                      Show simulated notification
                    </button>
                  </p>
                )}
                {step === "notify" && (
                  <p className="note">{profile.integration}. Planned integration behavior, simulated here.</p>
                )}
                <p style={{ marginTop: 16 }}>
                  <button
                    className="btn btn--ghost"
                    type="button"
                    onClick={() => {
                      const next = objects[(objects.indexOf(object) + 1) % objects.length]
                      chooseObject(next)
                    }}
                  >
                    Move Sense to another object
                  </button>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
