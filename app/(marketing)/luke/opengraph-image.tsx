import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { ImageResponse } from "next/og"
import { OG_SIZE, OgLogo, ogFonts } from "@/lib/og"
import { site } from "@/content/site"

export const alt = "Luke Nordin, founder of Mountline, in Keller, Texas"
export const size = OG_SIZE
export const contentType = "image/png"

export default async function LukeOpenGraphImage() {
  const photo = await readFile(join(process.cwd(), "public/luke.jpg"))
  const src = `data:image/jpeg;base64,${photo.toString("base64")}`
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#fffaf8", color: "#281d2d", fontFamily: "Geist", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -180, left: 280, width: 700, height: 700, borderRadius: 700, background: "radial-gradient(circle, rgba(196,151,236,0.32) 0%, rgba(0,0,0,0) 70%)" }} />
        <div style={{ display: "flex", width: 470, height: 630, padding: "48px 0 48px 56px" }}>
          <img src={src} width={390} height={534} alt="" style={{ borderRadius: 28, objectFit: "cover" }} />
        </div>
        <div style={{ display: "flex", flex: 1, flexDirection: "column", justifyContent: "space-between", padding: "56px 64px 52px 36px" }}>
          <OgLogo />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 22, color: "#6e3457" }}>{site.card.role}</div>
            <div style={{ display: "flex", marginTop: 12, fontSize: 68, fontWeight: 500, letterSpacing: "-0.04em", lineHeight: 0.98 }}>Luke Nordin</div>
            <div style={{ display: "flex", marginTop: 18, fontSize: 26, lineHeight: 1.35, color: "#524752", maxWidth: 460 }}>{site.card.line}</div>
          </div>
          <div style={{ display: "flex", fontSize: 22, color: "#6e3457" }}>{site.card.place}</div>
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  )
}
