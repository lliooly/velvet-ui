#!/usr/bin/env node

import fs from "node:fs"
import path from "node:path"

const rootDir = process.cwd()
const pkgDir = path.join(rootDir, "dist/package")

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"))
}

function walkFiles(dir) {
  const results = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      results.push(...walkFiles(full))
    } else {
      results.push(full)
    }
  }
  return results
}

const errors = []

const rootPkg = readJson(path.join(rootDir, "package.json"))
const builtPkgPath = path.join(pkgDir, "package.json")

if (!fs.existsSync(builtPkgPath)) {
  console.error("Missing dist/package/package.json. Run `pnpm pkg:build` first.")
  process.exit(1)
}

const builtPkg = readJson(builtPkgPath)

if (builtPkg.name !== "velvet-kit") {
  errors.push(`Expected package name "velvet-kit", got "${builtPkg.name}"`)
}
if (builtPkg.version !== rootPkg.version) {
  errors.push(
    `Version mismatch: dist/package has "${builtPkg.version}", root package.json has "${rootPkg.version}"`
  )
}
if (builtPkg.publishConfig?.registry !== "https://registry.npmjs.org") {
  errors.push(
    `publishConfig.registry must be set to "https://registry.npmjs.org"`
  )
}
if (builtPkg.publishConfig?.access !== "public") {
  errors.push(`publishConfig.access must be "public"`)
}
if (!builtPkg.repository?.url?.includes("github.com/lliooly/velvet-ui")) {
  errors.push(
    `dist/package/package.json must include repository.url pointing to github.com/lliooly/velvet-ui for npm provenance`
  )
}
if (builtPkg.type !== "module") {
  errors.push(`Expected package type "module", got "${builtPkg.type}"`)
}

// Verify every export target exists
for (const [subpath, target] of Object.entries(builtPkg.exports || {})) {
  const pathsToCheck =
    typeof target === "string"
      ? [target]
      : Object.values(target).filter((v) => typeof v === "string")
  for (const relTarget of pathsToCheck) {
    const resolved = path.join(pkgDir, relTarget)
    if (!fs.existsSync(resolved)) {
      errors.push(`Export "${subpath}" points to missing file: ${relTarget}`)
    }
  }
}

// Verify all emitted .js and .d.ts files have no leftover `@/` imports and all relative imports resolve
const codeFiles = walkFiles(pkgDir).filter(
  (file) => file.endsWith(".js") || file.endsWith(".d.ts")
)

for (const filePath of codeFiles) {
  const content = fs.readFileSync(filePath, "utf8")
  const relPath = path.relative(pkgDir, filePath)

  if (/(?:from|import)\s+["']@\//.test(content)) {
    errors.push(`Unresolved "@/" alias left in ${relPath}`)
  }

  for (const match of content.matchAll(
    /(?:from|import)\s+["'](\.\.?\/[^"']+)["']/g
  )) {
    const spec = match[1]
    const resolved = path.resolve(path.dirname(filePath), spec)
    const dtsFallback = resolved.replace(/\.js$/, ".d.ts")
    if (!fs.existsSync(resolved) && !(filePath.endsWith(".d.ts") && fs.existsSync(dtsFallback))) {
      errors.push(`Broken relative import "${spec}" in ${relPath}`)
    }
  }

  // Verify "use client" directive is preserved when source file has it
  if (filePath.endsWith(".js")) {
    const baseRel = relPath.replace(/\.js$/, "")
    const tsxSrc = path.join(rootDir, "src", `${baseRel}.tsx`)
    const tsSrc = path.join(rootDir, "src", `${baseRel}.ts`)
    const origSrcPath = fs.existsSync(tsxSrc) ? tsxSrc : tsSrc
    if (fs.existsSync(origSrcPath)) {
      const origFirstLine = fs.readFileSync(origSrcPath, "utf8").trimStart()
      if (
        origFirstLine.startsWith('"use client"') ||
        origFirstLine.startsWith("'use client'")
      ) {
        const outFirstLine = content.trimStart()
        if (
          !outFirstLine.startsWith('"use client"') &&
          !outFirstLine.startsWith("'use client'")
        ) {
          errors.push(`Missing "use client" directive in emitted ${relPath}`)
        }
      }
    }
  }
}

// Verify styles.css content
const stylesPath = path.join(pkgDir, "styles.css")
if (!fs.existsSync(stylesPath)) {
  errors.push("Missing dist/package/styles.css")
} else {
  const styles = fs.readFileSync(stylesPath, "utf8")
  for (const required of [
    '@source "./components";',
    '@source "./lib";',
    "@theme inline",
    ":root",
    ".dark",
    '[data-accent="blue"]',
    'data-velvet-theme-transition="radial"',
  ]) {
    if (!styles.includes(required)) {
      errors.push(`dist/package/styles.css is missing expected token/rule: ${required}`)
    }
  }
}

if (errors.length > 0) {
  console.error("\nPackage verification failed:\n")
  for (const error of errors) {
    console.error(`  - ${error}`)
  }
  console.error("")
  process.exit(1)
}

console.log(
  `Package verification passed: ${builtPkg.name}@${builtPkg.version} (${Object.keys(builtPkg.exports).length} export entries, ${codeFiles.length} emitted files, ready for npmjs.org).`
)
