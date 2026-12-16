import type { ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes, InputHTMLAttributes } from "react"

export function Field({
  label,
  hint,
  error,
  optional,
  children,
  htmlFor,
}: {
  label: string
  hint?: string
  error?: string
  optional?: boolean
  children: ReactNode
  htmlFor?: string
}) {
  const described = error ? `${htmlFor}-error` : hint ? `${htmlFor}-hint` : undefined
  return (
    <div className="field">
      <label className="t-label" htmlFor={htmlFor}>
        {label}
        {optional ? <span className="tone-secondary"> (optional)</span> : null}
      </label>
      {children}
      {hint && !error ? <p id={described} className="t-footnote tone-secondary field-hint">{hint}</p> : null}
      {error ? <p id={`${htmlFor}-error`} className="t-footnote tone-danger field-error" role="alert">{error}</p> : null}
    </div>
  )
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }

export function Input({ invalid, ...props }: InputProps) {
  return <input className="control" aria-invalid={invalid || undefined} {...props} />
}

export function Textarea({ invalid, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }) {
  return <textarea className="area" aria-invalid={invalid || undefined} {...props} />
}

export function Select({ invalid, options, placeholder, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean; options: { value: string; label: string }[]; placeholder?: string }) {
  return (
    <select className="select" aria-invalid={invalid || undefined} {...props}>
      {placeholder ? <option value="">{placeholder}</option> : null}
      {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
  )
}

export function Checkbox({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="check">
      <input type="checkbox" {...props} />
      <span className="t-label">{label}</span>
    </label>
  )
}
