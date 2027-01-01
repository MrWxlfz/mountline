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
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#f3f3f1", color: "#121211", fontFamily: "Geist", position: "relative", overflow: "hidden" }}>
        <div style={{ display: "flex", width: 470, height: 630, padding: "48px 0 48px 56px" }}>
          <img src={src} width={390} height={534} alt="" style={{ borderRadius: 8, objectFit: "cover" }} />
        </div>
        <div style={{ display: "flex", flex: 1, flexDirection: "column", justifyContent: "space-between", padding: "56px 64px 52px 36px" }}>
          <OgLogo color="#121211" />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 68, fontWeight: 500, letterSpacing: "-0.03em", lineHeight: 0.98 }}>Luke Nordin</div>
            <div style={{ display: "flex", marginTop: 18, fontSize: 26, lineHeight: 1.35, color: "#5a5a56", maxWidth: 460 }}>{site.card.line}</div>
          </div>
          <div style={{ display: "flex", fontSize: 22, color: "#5a5a56" }}>{site.card.role} · {site.card.place}</div>
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  )
}
