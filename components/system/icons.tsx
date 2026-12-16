import {
  ArrowLeft,
  AudioLines,
  Check,
  ChevronRight,
  House,
  Menu,
  Phone,
  Settings,
  X,
  type LucideIcon,
} from "lucide-react"

export const icons = {
  back: ArrowLeft,
  check: Check,
  chevron: ChevronRight,
  close: X,
  house: House,
  menu: Menu,
  phone: Phone,
  receptionist: AudioLines,
  settings: Settings,
} satisfies Record<string, LucideIcon>

export type IconName = keyof typeof icons

export function Icon({ name, size = "md" }: { name: IconName; size?: "sm" | "md" | "lg" }) {
  const Glyph = icons[name]
  const className = size === "lg" ? "icon-lg" : "icon"
  return <Glyph className={className} strokeWidth={1.75} aria-hidden="true" />
}
