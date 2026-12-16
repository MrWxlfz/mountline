import { ImageResponse } from "next/og"
import { OG_SIZE, OgFrame, ogFonts } from "@/lib/og"

export const alt = "Sign in to Mountline"
export const size = OG_SIZE
export const contentType = "image/png"

export default async function OpenGraphImage() {
  return new ImageResponse(
    <OgFrame kicker="Mountline ID" title="Sign in to Mountline" detail="For the Mountline team." />,
    { ...size, fonts: await ogFonts() },
  )
}
