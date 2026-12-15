/** Average weeks in a month. The figure is an estimate, not a forecast. */
const WEEKS_PER_MONTH = 4.345

export type CalculatorInputs = {
  avgJobValueCents: number
  missedCallsPerWeek: number
  closeRatePct: number
}

export function monthlyMissedRevenueCents(input: CalculatorInputs) {
  const value = input.missedCallsPerWeek * (input.closeRatePct / 100) * input.avgJobValueCents * WEEKS_PER_MONTH
  if (!Number.isFinite(value) || value <= 0) return 0
  return Math.round(value)
}

export function formatDollars(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(cents / 100)
}

const tradeDefaults: Record<string, CalculatorInputs> = {
  dental: { avgJobValueCents: 28500, missedCallsPerWeek: 8, closeRatePct: 45 },
  auto_repair: { avgJobValueCents: 45000, missedCallsPerWeek: 6, closeRatePct: 40 },
  hvac: { avgJobValueCents: 35000, missedCallsPerWeek: 7, closeRatePct: 35 },
  plumber: { avgJobValueCents: 32000, missedCallsPerWeek: 6, closeRatePct: 40 },
}

const fallback: CalculatorInputs = { avgJobValueCents: 25000, missedCallsPerWeek: 5, closeRatePct: 35 }

export function calculatorDefaults(industry: string): CalculatorInputs {
  return tradeDefaults[industry] ?? fallback
}
