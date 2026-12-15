import { ImageResponse } from "next/og"
import { OG_SIZE, OgLogo, ogColors, ogFonts } from "@/lib/og"

import { site } from "@/content/site"

export const alt = site.metadata.title
export const size = OG_SIZE
export const contentType = "image/png"

export default async function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: "68px 80px 60px",
          background: ogColors.forest,
          color: ogColors.onForest,
          fontFamily: "Figtree",
        }}
      >
        <OgLogo size={38} color={ogColors.onForest} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", marginTop: 34, fontSize: 24, fontWeight: 500, letterSpacing: "0.14em", textTransform: "uppercase", color: "#D5E2D8" }}>Keller, Texas</div>
          <div style={{ display: "flex", flexWrap: "wrap", marginTop: 12, maxWidth: 980, fontSize: 76, fontWeight: 600, lineHeight: 1.02, letterSpacing: "-0.045em" }}>
            A Keller business, easy to&nbsp;
            <span style={{ display: "flex", color: ogColors.sam }}>find.</span>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            paddingTop: 22,
            borderTop: "1px solid rgba(244,247,242,.2)",
            fontSize: 24,
            fontWeight: 500,
            color: "#D5E2D8",
          }}
        >
          <span style={{ display: "flex" }}>{site.card.homeLink}</span>
          <span style={{ display: "flex" }}>{site.person.town}</span>
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  )
}
