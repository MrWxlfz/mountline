export const dayIds = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const
export type DayId = (typeof dayIds)[number]

export const dayLabels: Record<DayId, string> = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
}

export const shortDayLabels: Record<DayId, string> = {
  mon: "Mon",
  tue: "Tue",
  wed: "Wed",
  thu: "Thu",
  fri: "Fri",
  sat: "Sat",
  sun: "Sun",
}

export type DayHours = { day: DayId; closed: boolean; open: string; close: string }

export function defaultHours(): DayHours[] {
  return dayIds.map((day) => ({
    day,
    closed: day === "sun",
    open: day === "sat" ? "09:00" : "08:00",
    close: day === "sat" ? "13:00" : "17:00",
  }))
}

export function formatClock(value: string) {
  const [hourText, minute] = value.split(":")
  const hour = Number(hourText)
  const suffix = hour >= 12 ? "PM" : "AM"
  const twelve = hour % 12 === 0 ? 12 : hour % 12
  return minute === "00" ? `${twelve} ${suffix}` : `${twelve}:${minute} ${suffix}`
}

export type HoursRow = { label: string; value: string }

/** Grouped weekday rows for people. The time zone stays out of this text. */
export function hoursRows(hours: readonly DayHours[]): HoursRow[] {
  const ordered = dayIds.map((day) => hours.find((item) => item.day === day)).filter((item): item is DayHours => Boolean(item))
  const rows: HoursRow[] = []
  let index = 0
  while (index < ordered.length) {
    const current = ordered[index]
    let end = index
    while (end + 1 < ordered.length && sameShift(ordered[end + 1], current)) end += 1
    const label = index === end ? shortDayLabels[current.day] : `${shortDayLabels[current.day]}–${shortDayLabels[ordered[end].day]}`
    rows.push({
      label,
      value: current.closed ? "Closed" : `${formatClock(current.open)}–${formatClock(current.close)}`,
    })
    index = end + 1
  }
  return rows
}

export function formatHours(hours: readonly DayHours[]) {
  const rows = hoursRows(hours)
  if (!rows.length) return ""
  return `${rows.map((row) => (row.value === "Closed" ? `${row.label} closed` : `${row.label} ${row.value}`)).join(", ")}.`
}

function sameShift(left: DayHours, right: DayHours) {
  return left.closed === right.closed && left.open === right.open && left.close === right.close
}
