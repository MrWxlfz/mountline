import { displayPhone, last4 } from "./phones.ts"

export type CallbackView = {
  display: string
  tel: string | null
  fictional: boolean
}

/** 555-01xx numbers are fiction. They are shown, and they never get a tel: link. */
export function fictionalCallback(tail: string | null): CallbackView {
  const end = (last4(tail) ?? "0100").slice(-4)
  const exchange = end.startsWith("01") ? end : `01${end.slice(-2)}`
  return { display: `(817) 555-${exchange}`, tel: null, fictional: true }
}

export function dialableTel(tel: string | null, fictional: boolean) {
  if (!tel || fictional) return null
  const digits = tel.replace(/\D/g, "")
  const national = digits.length === 11 && digits.startsWith("1") ? digits.slice(1) : digits
  if (national.length === 10 && national.slice(3, 6) === "555") return null
  return tel
}

/**
 * Full numbers are shown only for a real call that already has one on the owner-scoped record.
 * The webhook stores the last four digits. A migration would be required to persist the rest,
 * so a real call without a full number stays masked. Nothing here is written to a URL.
 */
export function presentCallback(input: {
  simulated: boolean
  last4: string | null
  extracted: readonly { label: string; value: string }[]
}): CallbackView {
  if (input.simulated) return fictionalCallback(input.last4)
  const row = input.extracted.find(item =>
    /^(?:(?:best |preferred )?(?:call ?back|caller|contact|customer|mobile|cell) )?(?:phone(?: number)?|number)$|^call ?back$/i.test(item.label.trim())
    && /^\+?[0-9(). -]+$/.test(item.value.trim())
    && /^1?\d{10}$/.test(item.value.replace(/\D/g, ""))
  )
  const digits = (row?.value ?? "").replace(/\D/g, "")
  if (digits.length === 10 || (digits.length === 11 && digits.startsWith("1"))) {
    const e164 = digits.length === 10 ? `1${digits}` : digits
    const national = e164.slice(1)
    if (national.slice(3, 6) === "555") return { display: displayPhone(`+${e164}`), tel: null, fictional: true }
    return { display: displayPhone(`+${e164}`), tel: `tel:+${e164}`, fictional: false }
  }
  if (input.last4) return { display: `(•••) •••-${input.last4}`, tel: null, fictional: false }
  return { display: "No number", tel: null, fictional: false }
}
