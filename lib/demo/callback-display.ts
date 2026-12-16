import { displayPhone, last4 } from "./phones.ts"

export type CallbackView = {
  display: string
  tel: string | null
  fictional: boolean
}

/** 555 numbers are reserved for fiction. Samples and fixture calls use them. */
export function fictionalCallback(tail: string | null): CallbackView {
  const end = (last4(tail) ?? "0100").slice(-4)
  return { display: `(817) 555-${end}`, tel: `tel:+1817555${end}`, fictional: true }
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
  const row = input.extracted.find((item) => /callback|phone|number/i.test(item.label) && !/last\s*4/i.test(item.label))
  const digits = (row?.value ?? "").replace(/\D/g, "")
  if (digits.length === 10 || (digits.length === 11 && digits.startsWith("1"))) {
    const e164 = digits.length === 10 ? `1${digits}` : digits
    return { display: displayPhone(`+${e164}`), tel: `tel:+${e164}`, fictional: false }
  }
  if (input.last4) return { display: `(•••) •••-${input.last4}`, tel: null, fictional: false }
  return { display: "No number", tel: null, fictional: false }
}
