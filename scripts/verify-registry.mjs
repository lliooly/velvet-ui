#!/usr/bin/env node

import { execFileSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

const rootDir = process.cwd()
const skipRebuild = process.argv.includes("--skip-rebuild")

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"))
}

function fail(errors) {
  console.error("\nRegistry verification failed:\n")
  for (const error of errors) {
    console.error(`  - ${error}`)
  }
  console.error("")
  process.exit(1)
}

const errors = []

const rootRegistryPath = path.join(rootDir, "registry.json")
if (!fs.existsSync(rootRegistryPath)) {
  fail(["Missing root registry.json"])
}

const rootRegistry = readJson(rootRegistryPath)
const includeFiles = Array.isArray(rootRegistry.include)
  ? rootRegistry.include
  : []

if (includeFiles.length === 0) {
  errors.push("registry.json has no included sub-manifests")
}

const sourceItems = new Map()
const countsByType = {}

for (const includeRelPath of includeFiles) {
  const manifestPath = path.join(rootDir, includeRelPath)
  if (!fs.existsSync(manifestPath)) {
    errors.push(`Included manifest does not exist: ${includeRelPath}`)
    continue
  }

  const manifestDir = path.dirname(manifestPath)
  const manifest = readJson(manifestPath)
  const items = Array.isArray(manifest.items) ? manifest.items : []

  for (const item of items) {
    if (!item.name || typeof item.name !== "string") {
      errors.push(`Item without valid name in ${includeRelPath}`)
      continue
    }
    if (sourceItems.has(item.name)) {
      errors.push(
        `Duplicate registry item "${item.name}" in ${includeRelPath} and ${sourceItems.get(item.name).manifest}`
      )
      continue
    }
    if (!item.type || !item.title || !item.description) {
      errors.push(
        `Registry item "${item.name}" in ${includeRelPath} is missing type, title, or description`
      )
    }
    if (!Array.isArray(item.files) || item.files.length === 0) {
      errors.push(`Registry item "${item.name}" has no files declared`)
    } else {
      for (const fileEntry of item.files) {
        const resolved = path.join(manifestDir, fileEntry.path)
        if (!fs.existsSync(resolved)) {
          errors.push(
            `Registry item "${item.name}" references missing file: ${path.relative(rootDir, resolved)}`
          )
        }
      }
    }

    sourceItems.set(item.name, {
      item,
      manifest: includeRelPath,
    })
    countsByType[item.type] = (countsByType[item.type] || 0) + 1
  }
}

// Verify COMPONENT_SLUGS in docs navigation all exist in the registry
const docsNavPath = path.join(rootDir, "src/data/docs-nav.ts")
if (fs.existsSync(docsNavPath)) {
  const docsNavSource = fs.readFileSync(docsNavPath, "utf8")
  const slugMatch = docsNavSource.match(
    /export const COMPONENT_SLUGS = \[([\s\S]*?)\] as const/
  )
  if (!slugMatch) {
    errors.push("Could not parse COMPONENT_SLUGS from src/data/docs-nav.ts")
  } else {
    const slugs = [...slugMatch[1].matchAll(/"([^"]+)"/g)].map((m) => m[1])
    for (const slug of slugs) {
      if (!sourceItems.has(slug)) {
        errors.push(
          `Documented component slug "${slug}" in src/data/docs-nav.ts is missing from registry manifests`
        )
      }
    }
  }
}

// Verify built public/r directory
const publicRDir = path.join(rootDir, "public/r")
if (!fs.existsSync(publicRDir)) {
  errors.push("Missing public/r directory; run `pnpm registry:build`")
} else {
  const builtIndexPath = path.join(publicRDir, "registry.json")
  if (!fs.existsSync(builtIndexPath)) {
    errors.push("Missing public/r/registry.json; run `pnpm registry:build`")
  } else {
    const builtIndex = readJson(builtIndexPath)
    const builtNames = new Set(
      (builtIndex.items || []).map((entry) => entry.name)
    )
    for (const name of sourceItems.keys()) {
      if (!builtNames.has(name)) {
        errors.push(`Item "${name}" is missing from public/r/registry.json`)
      }
      const itemOutputPath = path.join(publicRDir, `${name}.json`)
      if (!fs.existsSync(itemOutputPath)) {
        errors.push(`Missing built registry item: public/r/${name}.json`)
      } else {
        try {
          const builtItem = readJson(itemOutputPath)
          if (builtItem.name !== name) {
            errors.push(
              `Mismatched name in public/r/${name}.json (expected "${name}", got "${builtItem.name}")`
            )
          }
          if (!Array.isArray(builtItem.files) || builtItem.files.length === 0) {
            errors.push(`Built item public/r/${name}.json contains no files`)
          }
        } catch (err) {
          errors.push(
            `Invalid JSON in public/r/${name}.json: ${err instanceof Error ? err.message : String(err)}`
          )
        }
      }
    }

    const expectedFiles = new Set([
      "registry.json",
      ...[...sourceItems.keys()].map((name) => `${name}.json`),
    ])
    for (const fileName of fs.readdirSync(publicRDir)) {
      if (!expectedFiles.has(fileName)) {
        errors.push(`Unexpected stale file in public/r/: ${fileName}`)
      }
    }
  }
}

if (errors.length > 0) {
  fail(errors)
}

function resolveShadcnBin() {
  const pkgPath = path.join(rootDir, "node_modules/shadcn/package.json")
  if (!fs.existsSync(pkgPath)) {
    throw new Error("Could not find installed shadcn package in node_modules")
  }
  const pkg = readJson(pkgPath)
  const binRel = typeof pkg.bin === "string" ? pkg.bin : pkg.bin?.shadcn
  if (!binRel) {
    throw new Error("Could not resolve shadcn CLI entrypoint from package.json")
  }
  return path.resolve(path.dirname(pkgPath), binRel)
}

if (!skipRebuild) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "velvet-ui-registry-"))
  try {
    execFileSync(
      process.execPath,
      [resolveShadcnBin(), "build", "registry.json", "--output", tmpDir],
      {
        cwd: rootDir,
        stdio: "pipe",
      }
    )

    const committedFiles = fs.readdirSync(publicRDir).sort()
    const rebuiltFiles = fs.readdirSync(tmpDir).sort()

    const committedSet = new Set(committedFiles)
    const rebuiltSet = new Set(rebuiltFiles)

    for (const fileName of rebuiltFiles) {
      if (!committedSet.has(fileName)) {
        errors.push(
          `Registry drift: public/r/${fileName} is missing (run \`pnpm registry:build\`)`
        )
      }
    }
    for (const fileName of committedFiles) {
      if (!rebuiltSet.has(fileName)) {
        errors.push(
          `Registry drift: public/r/${fileName} is obsolete (run \`pnpm registry:build\`)`
        )
      }
    }

    for (const fileName of rebuiltFiles) {
      if (!committedSet.has(fileName)) continue
      const committedContent = fs.readFileSync(
        path.join(publicRDir, fileName),
        "utf8"
      )
      const rebuiltContent = fs.readFileSync(path.join(tmpDir, fileName), "utf8")
      if (committedContent !== rebuiltContent) {
        errors.push(
          `Registry drift: public/r/${fileName} is out of date with source (run \`pnpm registry:build\`)`
        )
      }
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  }
}

if (errors.length > 0) {
  fail(errors)
}

const breakdown = Object.entries(countsByType)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([type, count]) => `${type}: ${count}`)
  .join(", ")

console.log(
  `Registry verification passed: ${sourceItems.size} items (${breakdown})${skipRebuild ? " [rebuild skipped]" : " [zero drift vs public/r]"}.`
)
