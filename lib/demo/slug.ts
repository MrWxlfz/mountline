export function shopSlug(name: string, taken: Iterable<string> = []) {
  const base =
    name
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40)
      .replace(/-+$/g, "") || "shop"
  const used = new Set(taken)
  if (!used.has(base)) return base
  for (let n = 2; n < 50; n += 1) {
    const next = `${base.slice(0, 36)}-${n}`.replace(/-+$/g, "")
    if (!used.has(next)) return next
  }
  return `${base.slice(0, 28)}-${Date.now().toString(36)}`
}
