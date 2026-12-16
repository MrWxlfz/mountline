import { ImageResponse } from "next/og"
import { OG_SIZE, OgFrame, ogFonts } from "@/lib/og"
import { site } from "@/content/site"

export const alt = site.privacy.title
export const size = OG_SIZE
export const contentType = "image/png"

export default async function OpenGraphImage() {
  return new ImageResponse(
    <OgFrame kicker="Mountline" title={site.privacy.title} detail="mountline.dev/privacy" />,
    { ...size, fonts: await ogFonts() },
  )
}
