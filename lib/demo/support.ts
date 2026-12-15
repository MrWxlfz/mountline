export const SUPPORT_HOURLY_LIMIT = 5

export function supportWithinLimit(sentThisHour: number) {
  return sentThisHour < SUPPORT_HOURLY_LIMIT
}
