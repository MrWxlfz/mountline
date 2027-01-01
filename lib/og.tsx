import type { ReactNode } from "react"
import { readFile } from "node:fs/promises"
import { join } from "node:path"

/** Shared pieces for the generated share images. */

export const OG_SIZE = { width: 1200, height: 630 }

/** Geist 500, with Figtree kept for the wordmark so the logo stays the logo. */
export async function ogFonts() {
  const dir = join(process.cwd(), "app/fonts/og")
  const [geist, medium, semibold] = await Promise.all([
    readFile(join(dir, "geist-500.ttf")),
    readFile(join(dir, "figtree-500.ttf")),
    readFile(join(dir, "figtree-600.ttf")),
  ])
  return [
    { name: "Geist", data: geist, weight: 500 as const, style: "normal" as const },
    { name: "Figtree", data: medium, weight: 500 as const, style: "normal" as const },
    { name: "Figtree", data: semibold, weight: 600 as const, style: "normal" as const },
  ]
}

/** The logo lockup: the ridge mark plus "mountline". */
export function OgLogo({ size = 28, color = "#281d2d" }: { size?: number; color?: string }) {
  const scale = size / 19
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 * scale, fontFamily: "Figtree", fontSize: size, fontWeight: 600, letterSpacing: "-0.03em", color }}>
      <svg width={22 * scale} height={18 * scale} viewBox="0 0 22 18" fill="none">
        <path d="M1.5 16 6.8 7.6 9.6 11.2 14 2.6 20.5 16" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span style={{ display: "flex" }}>mountline</span>
    </div>
  )
}

/** Cool canvas with ink type. Matches the public marketing site. */
export function OgFrame({ kicker, title, detail = "mountline.dev" }: { kicker: string; title: ReactNode; detail?: string }) {
  return (
    <div style={{ display: "flex", width: "100%", height: "100%", background: "#f3f3f1", color: "#121211", fontFamily: "Geist", position: "relative", overflow: "hidden" }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", padding: "68px 76px 60px", position: "relative" }}>
        <OgLogo color="#121211" />
        <div style={{ display: "flex", marginTop: 14, maxWidth: 980, fontSize: 64, fontWeight: 500, lineHeight: 1.02, letterSpacing: "-0.03em" }}>{title}</div>
        <div style={{ display: "flex", fontSize: 22, color: "#5a5a56" }}>{kicker} · {detail}</div>
      </div>
    </div>
  )
}
