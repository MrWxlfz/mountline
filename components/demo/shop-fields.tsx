"use client"

import { Ridge } from "@/components/mountline/ridge"
import { useAppearance } from "@/components/mountline/appearance"
import { useState } from "react"
import { composeBusinessBrief, shopGreeting } from "@/lib/demo/brief"
import { dayIds, dayLabels, type DayHours } from "@/lib/demo/hours"
import { collectIds, collectLabels, type CollectId, type DemoProfile } from "@/lib/demo/schema"

export function ShopFields({
  draft,
  industries,
  patch,
}: {
  draft: DemoProfile
  industries: { id: string; label: string }[]
  patch: <K extends keyof DemoProfile>(key: K, value: DemoProfile[K]) => void
}) {
  return (
    <div className="dp-sets">
      <Field title="Business name">
        <input type="text" aria-label="Business name" value={draft.businessName} onChange={(event) => patch("businessName", event.target.value)} />
      </Field>
      <Field title="Owner first name" hint="Used in the owner app greeting.">
        <input type="text" aria-label="Owner first name" value={draft.ownerFirstName} onChange={(event) => patch("ownerFirstName", event.target.value)} />
      </Field>
      <Field title="Trade">
        <input type="text" aria-label="Trade" value={draft.trade} onChange={(event) => patch("trade", event.target.value)} />
      </Field>
      <Field title="How Sam says it" hint="Leave blank to use the business name.">
        <input type="text" aria-label="How Sam says it" value={draft.spokenName} onChange={(event) => patch("spokenName", event.target.value)} />
      </Field>
      <Field title="Category">
        <select aria-label="Category" value={draft.industry} onChange={(event) => patch("industry", event.target.value as DemoProfile["industry"])}>
          {industries.map((industry) => <option key={industry.id} value={industry.id}>{industry.label}</option>)}
        </select>
      </Field>
      <Field title="City">
        <input type="text" aria-label="City" value={draft.city} onChange={(event) => patch("city", event.target.value)} />
      </Field>
      <Field title="Hours" hint="Closed days stay closed. Sam can still take a request.">
        <div className="dp-hours">
          {dayIds.map((day) => {
            const hours = draft.hours.find((item) => item.day === day) ?? { day, closed: true, open: "08:00", close: "17:00" }
            return (
              <div key={day} className="dp-hours-row" data-closed={hours.closed ? "true" : "false"}>
                <span>{dayLabels[day]}</span>
                <input type="time" value={hours.open} disabled={hours.closed} aria-label={`${dayLabels[day]} open`} onChange={(event) => patch("hours", updateHours(draft.hours, day, { open: event.target.value }))} />
                <input type="time" value={hours.close} disabled={hours.closed} aria-label={`${dayLabels[day]} close`} onChange={(event) => patch("hours", updateHours(draft.hours, day, { close: event.target.value }))} />
                <label className="dp-check">
                  <input type="checkbox" checked={hours.closed} onChange={(event) => patch("hours", updateHours(draft.hours, day, { closed: event.target.checked }))} />
                  Closed
                </label>
              </div>
            )
          })}
        </div>
      </Field>
      <Field title="Services" hint="One service per line.">
        <textarea aria-label="Services" value={draft.services.join("\n")} onChange={(event) => patch("services", lines(event.target.value))} />
      </Field>
      <Field title="Service area" hint="One place per line.">
        <textarea aria-label="Service area" value={draft.serviceArea.join("\n")} onChange={(event) => patch("serviceArea", lines(event.target.value))} />
      </Field>
      <Field title="What Sam collects" hint="He asks for these, then the owner gets the details.">
        <div className="dp-checks">
          {collectIds.map((id) => (
            <label key={id} className="dp-check dp-check-row">
              <input
                type="checkbox"
                checked={draft.collects.includes(id)}
                onChange={() => patch("collects", toggleCollect(draft.collects, id))}
              />
              {collectLabels[id]}
            </label>
          ))}
        </div>
        <input
          type="text"
          aria-label="Custom item Sam collects"
          value={draft.collectCustom}
          onChange={(event) => patch("collectCustom", event.target.value)}
        />
      </Field>
      <Field title="Notes" hint="Short notes or answers Sam can use. No prices.">
        <textarea aria-label="Notes" maxLength={600} value={draft.notes} onChange={(event) => patch("notes", event.target.value)} />
        <span className="dp-count">{draft.notes.length}/600</span>
      </Field>
    </div>
  )
}

export function LinePreview({ draft }: { draft: DemoProfile }) {
  const [open, setOpen] = useState(false)
  const { dark } = useAppearance()
  const greeting = shopGreeting(draft.spokenName || draft.businessName)
  const brief = composeBusinessBrief(draft)
  return (
    <section className="dp-preview" aria-label="What the line will say">
      <div className="mc-wave"><Ridge ink={!dark} /></div>
      <h2>Demo greeting</h2>
      <p>{greeting}</p>
      <h2>Brief</h2>
      {open ? <p className="dp-mono dp-brief">{brief}</p> : null}
      <button type="button" className="dp-btn-line" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        {open ? "Hide brief" : "Show full brief"}
      </button>
    </section>
  )
}

function Field({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="dp-set">
      <div>
        <h3>{title}</h3>
        {hint ? <p>{hint}</p> : null}
      </div>
      <div className="dp-set-control">{children}</div>
    </div>
  )
}

function lines(value: string) {
  return value.split("\n").map((line) => line.trim()).filter(Boolean)
}

function updateHours(hours: DayHours[], day: DayHours["day"], change: Partial<DayHours>) {
  return hours.map((item) => (item.day === day ? { ...item, ...change } : item))
}

function toggleCollect(current: CollectId[], id: CollectId): CollectId[] {
  return current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
}
