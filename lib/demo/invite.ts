/** Home-screen title. A long shop name becomes its first word, then Mountline. */
export function ownerShortName(name: string) {
  const clean = name.trim()
  if (!clean) return "Mountline"
  if (clean.length <= 12) return clean
  const first = clean.split(/\s+/)[0] ?? ""
  return first.length > 0 && first.length <= 12 ? first : "Mountline"
}

/** The text Luke shares from the admin. The code is only in this string while it is still on screen. */
export function ownerInviteMessage(input: { shop: string; slug: string; code: string; expiresAt: string }) {
  const when = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(input.expiresAt))
  return [
    input.shop,
    `https://mountline.dev/o/${input.slug}`,
    input.code,
    `Good through ${when}.`,
    "Add it to your Home Screen.",
  ].join("\n")
}

export function ownerAccessLabel(
  access: { expiresAt: string; revokedAt: string | null } | null,
  now: number,
) {
  if (!access) return "No code yet"
  if (access.revokedAt) return "Revoked"
  const left = Date.parse(access.expiresAt) - now
  if (!Number.isFinite(left) || left <= 0) return "Expired"
  const days = Math.max(1, Math.round(left / 86_400_000))
  return `Active · expires in ${days}d`
}
