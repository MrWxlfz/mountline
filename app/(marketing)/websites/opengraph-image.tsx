import { ImageResponse } from "next/og"
import { OG_SIZE, OgFrame, ogFonts } from "@/lib/og"
import { site } from "@/content/site"

export const alt = site.websites.title
export const size = OG_SIZE
export const contentType = "image/png"

export default async function OpenGraphImage() {
  return new ImageResponse(
    <OgFrame kicker="Keller, Texas" title={site.websites.title} detail="mountline.dev/websites" />,
    { ...size, fonts: await ogFonts() },
  )
}
