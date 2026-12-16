// Fails the build when Phase 1 UI hard-codes design values.
// Rules: DESIGN.md and scripts/design-token-allowlist.json.

import { readFileSync, readdirSync, statSync } from "node:fs"
import { join, relative, sep } from "node:path"

const root = join(import.meta.dirname, "..")
const allow = JSON.parse(readFileSync(join(root, "scripts/design-token-allowlist.json"), "utf8"))

const scanRoots = [
  "app/(marketing)/page.tsx",
  "app/(marketing)/contact",
  "app/(dev)",
  "app/o",
  "components/owner",
  "components/system",
  "components/marketing",
  "components/brand/wordmark.tsx",
  "components/site/public-page.tsx",
]

const skipNames = new Set(["opengraph-image.tsx", "twitter-image.tsx", "icon", "splash"])

const colorRe = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/
const fontSizeRe = /font-size\s*:\s*\d/
const platformColorRe = /themeColor|theme_color|background_color/
const arbitraryRe = /-\[(?!var\(--)[^\]]+\]/
const styleAttrRe = /style=\{\{([\s\S]*?)\}\}|style="([^"]*)"/g
const allowedInline = new Set(allow.inlineStyleProperties)

function rawDeclaration(line, property) {
  const match = line.match(new RegExp(`${property}\\s*:\\s*([^;]+)`))
  if (!match) return false
  return match[1].trim().split(/\s+/).some((part) => part !== "0" && !part.startsWith("var("))
}

const alwaysScan = new Set(["components/site/public-page.tsx"])

function excluded(rel) {
  const norm = rel.split(sep).join("/")
  if (alwaysScan.has(norm)) return false
  if (skipNames.has(norm.split("/").pop())) return true
  return allow.exclude.some((pattern) => matchGlob(norm, pattern))
}

function matchGlob(path, pattern) {
  const escaped = pattern
    .replace(/[.+^${}()|[\]\\]/g, "\\$&")
    .replace(/\*\*/g, "§")
    .replace(/\*/g, "[^/]*")
    .replace(/§/g, ".*")
  return new RegExp(`^${escaped}$`).test(path)
}

function walk(target, out) {
  const abs = join(root, target)
  let info
  try {
    info = statSync(abs)
  } catch {
    return
  }
  if (info.isFile()) {
    out.push(abs)
    return
  }
  for (const name of readdirSync(abs)) {
    if (name === "node_modules" || name === ".next") continue
    walk(join(target, name), out)
  }
}

const files = []
for (const target of scanRoots) walk(target, files)

const problems = []

for (const file of files) {
  const rel = relative(root, file)
  if (excluded(rel)) continue
  if (allow.sources.includes(rel.split(sep).join("/"))) continue
  const text = readFileSync(file, "utf8")
  const lines = text.split("\n")
  lines.forEach((line, index) => {
    const where = `${rel}:${index + 1}`
    const colorLine = line.replace(/href="#[^"]*"/g, "").replace(/url\(#/g, "")
    // OS chrome (viewport themeColor, web manifest) requires a hex. It is not UI paint.
    if (colorRe.test(colorLine) && !platformColorRe.test(line)) problems.push(`${where} color literal`)
    if (fontSizeRe.test(line)) problems.push(`${where} raw font-size`)
    if (rawDeclaration(line, "border-radius")) problems.push(`${where} raw border-radius`)
    if (rawDeclaration(line, "box-shadow")) problems.push(`${where} raw box-shadow`)
    if (arbitraryRe.test(line)) problems.push(`${where} arbitrary Tailwind value`)
  })
  for (const match of text.matchAll(styleAttrRe)) {
    const body = match[1] ?? match[2] ?? ""
    const props = [...body.matchAll(/(?:^|[,{\s])(?:"|')?(--)?([A-Za-z][\w-]*)(?:"|')?\s*:/g)]
    for (const prop of props) {
      if (prop[1] === "--") continue
      const name = prop[2].replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
      if (allowedInline.has(name) || allowedInline.has(prop[2])) continue
      const design = /color|background|font|padding|margin|gap|radius|shadow|width|height|size|border|inset|top|right|bottom|left|letter|line-height|lineHeight/.test(name)
      if (design) problems.push(`${rel} inline style sets ${prop[2]}`)
    }
  }
}

if (problems.length) {
  console.error("\nDesign tokens check failed:\n" + problems.map((line) => `  - ${line}`).join("\n") + "\n")
  process.exit(1)
}

console.log(`check:design passed (${files.length} files scanned, ${allow.exclude.length} legacy patterns excluded)`)
