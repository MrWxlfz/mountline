import { ImageResponse } from "next/og"
import { OG_SIZE, OgFrame, ogFonts } from "@/lib/og"
import { site } from "@/content/site"

export const alt = site.sam.pageTitle
export const size = OG_SIZE
export const contentType = "image/png"

export default async function OpenGraphImage() {
  return new ImageResponse(
    <OgFrame kicker={site.sam.early} title={site.sam.pageTitle} detail={site.sam.number} />,
    { ...size, fonts: await ogFonts() },
  )
}
