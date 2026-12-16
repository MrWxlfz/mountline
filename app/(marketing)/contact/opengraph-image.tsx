import { ImageResponse } from "next/og"
import { OG_SIZE, OgFrame, ogFonts } from "@/lib/og"
import { site } from "@/content/site"

export const alt = site.contact.title
export const size = OG_SIZE
export const contentType = "image/png"

export default async function OpenGraphImage() {
  return new ImageResponse(
    <OgFrame kicker={site.footer.area} title={site.contact.title} detail={site.contact.email} />,
    { ...size, fonts: await ogFonts() },
  )
}
