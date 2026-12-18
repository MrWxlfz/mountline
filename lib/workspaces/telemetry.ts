// Private URLs can occur in nested breadcrumbs, spans or exception messages after navigation.
// Drop the whole envelope item instead of trying to redact individual path fragments.
export function withoutWorkspaceData<T>(item: T): T | null {
  try {
    return /(?:\/|%2f)(?:o|w)(?:\/|%2f)|\bml_owner\b/i.test(JSON.stringify(item)) ? null : item
  } catch { return null }
}
