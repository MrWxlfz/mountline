import { redirect } from "next/navigation"
import { getSafeTeamRedirect } from "@/lib/auth/identity-rules"

type ClientLoginPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>
}

export default async function ClientLoginPage({ searchParams }: ClientLoginPageProps) {
  const params = searchParams ? await searchParams : {}
  const requested = getSafeTeamRedirect(params.redirect_url)
  redirect(requested ? `/id?redirect_url=${encodeURIComponent(requested)}` : "/id")
}
