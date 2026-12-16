import { ImageResponse } from "next/og"
import { readInvite } from "@/lib/demo/invite-link"
import { isOwnerSlug } from "@/lib/demo/owner-access"
import { OG_SIZE, ogFonts } from "@/lib/og"

export const alt = "Your receptionist is ready"
export const size = OG_SIZE
export const contentType = "image/png"

export default async function InviteImage({ params }: { params: Promise<{ slug: string; token: string }> }) {
  const { slug, token } = await params
  const invite = isOwnerSlug(slug) ? await readInvite(slug, token) : null
  const shop = invite?.shop ?? ""
  const titleSize = shop.length > 42 ? 48 : shop.length > 26 ? 60 : 76
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          background: "#07040c",
          color: "#fafafa",
          fontFamily: "Figtree",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -200,
            left: -140,
            width: 860,
            height: 860,
            borderRadius: 860,
            background: "radial-gradient(circle, rgba(108,58,176,0.95) 0%, rgba(72,32,128,0.45) 42%, rgba(7,4,12,0) 72%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: -160,
            bottom: -240,
            width: 900,
            height: 900,
            borderRadius: 900,
            background: "radial-gradient(circle, rgba(176,48,72,0.9) 0%, rgba(90,20,36,0.4) 46%, rgba(7,4,12,0) 74%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "radial-gradient(circle at 50% 30%, rgba(12,4,20,0.05) 0%, rgba(0,0,0,0.45) 78%)",
          }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            padding: "68px 76px",
            position: "relative",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <svg width="44" height="36" viewBox="0 0 22 18" fill="none">
              <path d="M1.5 16 6.8 7.6 9.6 11.2 14 2.6 20.5 16" stroke="#fafafa" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div style={{ display: "flex", fontSize: 32, fontWeight: 600, letterSpacing: "-0.03em" }}>mountline</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {shop ? (
              <div style={{ display: "flex", fontSize: titleSize, fontWeight: 600, letterSpacing: "-0.045em", lineHeight: 1.02, maxWidth: 980 }}>
                {shop}
              </div>
            ) : (
              <div style={{ display: "flex", fontSize: 72, fontWeight: 600, letterSpacing: "-0.045em" }}>Mountline</div>
            )}
            <div style={{ display: "flex", marginTop: 18, fontSize: 32, fontWeight: 500, color: "rgba(250,250,250,0.78)" }}>
              Your receptionist is ready
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  )
}
