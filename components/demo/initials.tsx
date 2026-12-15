export function initialsFor(name: string) {
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("")
  return letters || "M"
}

export function inkOn(hex: string) {
  const value = Number.parseInt(hex.replace("#", ""), 16)
  if (!Number.isFinite(value)) return "#141518"
  const red = (value >> 16) & 255
  const green = (value >> 8) & 255
  const blue = value & 255
  const luminance = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255
  return luminance > 0.62 ? "#141518" : "#ffffff"
}

export function Initials({ name, color, size = 40 }: { name: string; color: string; size?: number }) {
  return (
    <span className="dp-mark" style={{ width: size, height: size, background: color, color: inkOn(color), fontSize: Math.round(size * 0.36) }} aria-hidden="true">
      {initialsFor(name)}
    </span>
  )
}
