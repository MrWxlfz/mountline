/** Where /auth/redirect sends someone after Mountline ID. Admins only honor /demo. */
export function postSignInPath(input: { isAdmin: boolean; isTeamMember: boolean; requested: string | null }) {
  const requested = input.requested
  if (input.isAdmin) {
    if (requested && (isDemoPath(requested) || isReceptionistPath(requested))) return requested
    return "/demo"
  }
  if (input.isTeamMember) {
    if (requested && isReceptionistPath(requested)) return requested
    return "/team/receptionist"
  }
  return "/no-account"
}

function pathOnly(value: string) {
  return value.split(/[?#]/)[0] || "/"
}

function isDemoPath(value: string) {
  const path = pathOnly(value)
  return path === "/demo" || path.startsWith("/demo/")
}

function isReceptionistPath(value: string) {
  const path = pathOnly(value)
  return path === "/team/receptionist" || path.startsWith("/team/receptionist/")
}
