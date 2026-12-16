"use client"

import * as SwitchPrimitive from "@radix-ui/react-switch"

export function Switch({ label, checked, onCheckedChange, disabled }: { label: string; checked: boolean; onCheckedChange: (value: boolean) => void; disabled?: boolean }) {
  return (
    <label className="switch-row">
      <SwitchPrimitive.Root className="switch" checked={checked} onCheckedChange={onCheckedChange} disabled={disabled}>
        <SwitchPrimitive.Thumb />
      </SwitchPrimitive.Root>
      <span className="t-label">{label}</span>
    </label>
  )
}

export function SegmentedControl({
  value,
  onChange,
  options,
  label,
}: {
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
  label: string
}) {
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <button key={option.value} type="button" role="radio" aria-checked={value === option.value} data-on={value === option.value} onClick={() => onChange(option.value)}>
          {option.label}
        </button>
      ))}
    </div>
  )
}

export function ChoiceList({
  type,
  value,
  onChange,
  options,
  label,
}: {
  type: "single" | "multi"
  value: string[]
  onChange: (value: string[]) => void
  options: { value: string; label: string; description?: string }[]
  label: string
}) {
  function toggle(id: string) {
    if (type === "single") {
      onChange([id])
      return
    }
    onChange(value.includes(id) ? value.filter((item) => item !== id) : [...value, id])
  }
  return (
    <div className="choice-list" role="group" aria-label={label}>
      {options.map((option) => {
        const on = value.includes(option.value)
        return (
          <button key={option.value} type="button" className="choice" data-on={on} aria-pressed={on} onClick={() => toggle(option.value)}>
            <span>
              <span className="t-label">{option.label}</span>
              {option.description ? <span className="t-callout tone-secondary">{option.description}</span> : null}
            </span>
          </button>
        )
      })}
    </div>
  )
}
