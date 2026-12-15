/** The public Sam line. The demo portal never places or routes a call with this number. */
export const PUBLIC_SAM_NUMBER = "+18174820677"
/** The public Sam agent. The demo portal never overrides or edits this agent. */
export const PUBLIC_SAM_AGENT_ID = "agent_7ebef79f8d802353cf5fbe5395"
/** Mountline Demo. Dial-in QR uses this number. */
export const DEMO_PORTAL_NUMBER = "+18176326909"

export function demoPortalNumber() {
  const configured = process.env.RETELL_DEMO_PORTAL_NUMBER?.trim()
  const number = configured || DEMO_PORTAL_NUMBER
  if (number === PUBLIC_SAM_NUMBER) return null
  return /^\+1[2-9]\d{9}$/.test(number) ? number : null
}

export function displayPhone(e164: string) {
  const digits = e164.replace(/\D/g, "")
  if (digits.length === 11 && digits.startsWith("1")) {
    return `(${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`
  }
  return e164
}

export function last4(value: string | null | undefined) {
  const digits = (value ?? "").replace(/\D/g, "")
  return digits.length >= 4 ? digits.slice(-4) : null
}

export function maskLast4(value: string | null | undefined) {
  const tail = last4(value)
  return tail ? `(•••) •••-${tail}` : "No number"
}

/** Hide a spoken phone number, keeping the last four digits. Short numbers such as 911 stay. */
export function maskSpokenNumbers(text: string) {
  return text.replace(/\+?\d[\d\s().-]{6,}\d/g, (match) => {
    const digits = match.replace(/\D/g, "")
    if (digits.length < 7) return match
    return `(•••) •••-${digits.slice(-4)}`
  })
}
