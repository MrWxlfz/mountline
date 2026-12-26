import { readFile } from "node:fs/promises"
import path from "node:path"
import { ImageResponse } from "next/og"

export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default async function OpenGraphImage() {
  const photo = await readFile(path.join(process.cwd(), "public/assets/sense-hero-puck.jpg"))
  const src = `data:image/jpeg;base64,${photo.toString("base64")}`

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#f3efe6",
          color: "#1c1b18",
          padding: 64,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 520 }}>
          <div style={{ fontSize: 28 }}>sense</div>
          <div style={{ fontSize: 72, lineHeight: 0.95, letterSpacing: -2 }}>Give anything intelligence.</div>
          <div style={{ fontSize: 24, color: "#4a4740" }}>Concept by Mountline Labs</div>
        </div>
        <img src={src} alt="" width={520} height={500} style={{ objectFit: "cover", borderRadius: 28 }} />
      </div>
    ),
    size,
  )
}
