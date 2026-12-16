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
        title={<span style={{ display: "flex", flexDirection: "column" }}><span style={{ display: "flex" }}>Get found.</span><span style={{ display: "flex" }}>Get chosen.</span></span>}
        detail={site.card.homeLink}
      />
    ),
    { ...size, fonts: await ogFonts() },
  )
}
