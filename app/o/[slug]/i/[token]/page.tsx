import type { Metadata, Viewport } from "next"
import { InviteLanding } from "@/components/owner/invite-landing"
import { readInvite } from "@/lib/demo/invite-link"
import { isOwnerSlug } from "@/lib/demo/owner-access"

export const viewport: Viewport = {
  themeColor: "#120814",
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; token: string }> }): Promise<Metadata> {
  const { slug, token } = await params
  const invite = isOwnerSlug(slug) ? await readInvite(slug, token) : null
  const title = invite?.shop ?? "Mountline"
  const description = "Your receptionist is ready."
  return {
    title,
    description,
    referrer: "no-referrer",
    robots: { index: false, follow: false },
    openGraph: { title, description, siteName: "Mountline" },
    twitter: { card: "summary_large_image", title, description },
  }
}

export default async function InvitePage({ params }: { params: Promise<{ slug: string; token: string }> }) {
  const { slug, token } = await params
  const invite = isOwnerSlug(slug) ? await readInvite(slug, token) : null
  return <InviteLanding slug={slug} token={token} shop={invite?.shop ?? null} />
}
