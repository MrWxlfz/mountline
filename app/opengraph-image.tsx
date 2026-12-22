import { ImageResponse } from "next/og"
import { OG_SIZE, OgFrame, ogFonts } from "@/lib/og"
import { site } from "@/content/site"

export const alt = site.metadata.title
export const size = OG_SIZE
export const contentType = "image/png"

export default async function OpenGraphImage() {
  return new ImageResponse(
    (
      <OgFrame
        kicker={site.story.heroEyebrow}
        title={<span style={{ display: "flex", flexDirection: "column" }}><span style={{ display: "flex" }}>{site.homePage.titleLines[0]}</span><span style={{ display: "flex", color: "#782b51" }}>{site.homePage.titleLines[1]}</span></span>}
        detail={site.card.homeLink}
      />
    ),
    { ...size, fonts: await ogFonts() },
  )
}
