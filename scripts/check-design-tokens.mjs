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
const styleAttrRe = /style="([^"]*)"/g
const offScaleRe = /(?:^|[\s"'`])(?:[a-z0-9-]+:)*(?:text-(?:xs|sm|base|lg|xl|[2-9]xl)|rounded(?:-(?:none|sm|md|lg|xl|2xl|3xl|full))?|shadow(?:-(?:sm|md|lg|xl|2xl|inner|none))?|(?:p|px|py|pt|pr|pb|pl|m|mx|my|mt|mr|mb|ml|gap|space-x|space-y)-\d+\.5)(?=$|[\s"'`])/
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
    if ((line.includes("className") || line.includes("class=")) && offScaleRe.test(line)) problems.push(`${where} off-scale Tailwind utility`)
  })
  for (const match of text.matchAll(styleAttrRe)) {
    checkStyleBody(match[1] ?? "", rel, problems)
  }
  scanStyleExpressions(text, rel, problems)
}

function stripStrings(source) {
  return source.replace(/`(?:\\.|[^`])*`|"(?:\\.|[^"])*"|'(?:\\.|[^'])*'/g, "''")
}

function propertyNames(body) {
  return [...body.matchAll(/(?:^|[,{\s])(?:"|')?(--)?([A-Za-z][\w-]*)(?:"|')?\s*:/g)]
}

function checkStyleBody(body, rel, problems) {
  const bare = stripStrings(body)
  if (/\.\.\./.test(bare)) {
    problems.push(`${rel} spread inline style`)
    return
  }
  for (const prop of propertyNames(body)) {
    if (prop[1] === "--") continue
    const name = prop[2].replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
    if (allowedInline.has(name) || allowedInline.has(prop[2])) continue
    const design = /color|background|font|padding|margin|gap|radius|shadow|width|height|size|border|inset|top|right|bottom|left|letter|line-height|lineHeight/.test(name)
    if (design) problems.push(`${rel} inline style sets ${prop[2]}`)
  }
}

function readBalanced(text, start) {
  let depth = 1
  let quote = null
  for (let index = start; index < text.length; index += 1) {
    const char = text[index]
    if (quote) {
      if (char === "\\") {
        index += 1
        continue
      }
      if (quote === "`" && char === "$" && text[index + 1] === "{") {
        const inner = readBalanced(text, index + 2)
        if (inner == null) return null
        index += 1 + inner.length + 1
        continue
      }
      if (char === quote) quote = null
      continue
    }
    if (char === '"' || char === "'" || char === "`") {
      quote = char
      continue
    }
    if (char === "{" || char === "(" || char === "[") depth += 1
    else if (char === "}" || char === ")" || char === "]") {
      depth -= 1
      if (depth === 0) return text.slice(start, index)
    }
  }
  return null
}

function scanStyleExpressions(text, rel, problems) {
  let cursor = 0
  while (cursor < text.length) {
    const at = text.indexOf("style={", cursor)
    if (at === -1) return
    const expr = readBalanced(text, at + "style={".length)
    if (expr == null) return
    const line = text.slice(0, at).split("\n").length
    const where = `${rel}:${line}`
    const trimmed = expr.trim()
    const bare = stripStrings(trimmed)
    if (/\.\.\./.test(bare)) problems.push(`${where} spread inline style`)
    else if (trimmed.startsWith("{") && trimmed.endsWith("}")) checkStyleBody(trimmed, where, problems)
    else if (/^[A-Za-z_$][\w$]*$/.test(trimmed)) problems.push(`${where} computed inline style`)
    else {
      const names = propertyNames(trimmed)
      if (!names.length && /["']--/.test(trimmed)) checkStyleBody(trimmed, where, problems)
      else if (!names.length) problems.push(`${where} computed inline style`)
      else checkStyleBody(trimmed, where, problems)
    }
    cursor = at + "style={".length + expr.length
  }
}

if (problems.length) {
  console.error("\nDesign tokens check failed:\n" + problems.map((line) => `  - ${line}`).join("\n") + "\n")
  process.exit(1)
}

console.log(`check:design passed (${files.length} files scanned, ${allow.exclude.length} legacy patterns excluded)`)
