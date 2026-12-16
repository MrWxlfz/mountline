export const receptionSections = ["greeting", "hours", "answers", "services", "handling"] as const

export type ReceptionSection = (typeof receptionSections)[number]

export function isReceptionSection(value: string): value is ReceptionSection {
  return (receptionSections as readonly string[]).includes(value)
}
