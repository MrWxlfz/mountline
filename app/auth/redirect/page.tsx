import { redirect } from "next/navigation"
import { getDemoAdminAccess } from "@/lib/auth/admin"
import { getSafeTeamRedirect } from "@/lib/auth/identity-rules"
import { getServerIdentity } from "@/lib/auth/identity"
import { getNorthlineTeamAccess } from "@/lib/auth/team"
import { postSignInPath } from "@/lib/demo/routing"

type AuthRedirectPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>
}

export default async function AuthRedirectPage({ searchParams }: AuthRedirectPageProps) {
  const params = searchParams ? await searchParams : {}
  const requested = getSafeTeamRedirect(params.redirect_url)
  const identity = await getServerIdentity()

  if (!identity) {
    redirect(requested ? `/id?redirect_url=${encodeURIComponent(requested)}` : "/id")
  }

  const [admin, team] = await Promise.all([getDemoAdminAccess(identity), getNorthlineTeamAccess(identity)])
  if (team.status === "error" && admin.status !== "authorized") {
    throw new Error("Mountline ID authorization could not be verified.")
  }

  redirect(postSignInPath({
    isAdmin: admin.status === "authorized",
    isTeamMember: team.status === "authorized",
    requested,
  }))
}
