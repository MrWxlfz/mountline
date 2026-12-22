import { existsSync } from "node:fs"
import { dirname, resolve as resolvePath } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const root = resolvePath(dirname(fileURLToPath(import.meta.url)), "../../..")

function firstExisting(base) {
  for (const candidate of [base, base + ".ts", base + ".tsx", base + ".js", base + ".mjs"]) {
    if (existsSync(candidate)) return candidate
  }
  return null
}

export async function resolve(specifier, context, nextResolve) {
  if (specifier === "server-only") return { url: "data:text/javascript,export {}", shortCircuit: true }
  if (specifier === "next/headers") {
    return {
      url: "data:text/javascript,export function cookies(){throw new Error('cookies')} export function headers(){throw new Error('headers')}",
      shortCircuit: true,
    }
  }
  if (specifier.startsWith("@/")) {
    const found = firstExisting(resolvePath(root, specifier.slice(2)))
    if (found) return nextResolve(pathToFileURL(found).href, context)
  }
  if ((specifier.startsWith("./") || specifier.startsWith("../")) && context.parentURL?.startsWith("file:")) {
    const found = firstExisting(resolvePath(dirname(fileURLToPath(context.parentURL)), specifier))
    if (found) return nextResolve(pathToFileURL(found).href, context)
  }
  return nextResolve(specifier, context)
}
