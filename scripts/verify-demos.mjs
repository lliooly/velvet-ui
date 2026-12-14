#!/usr/bin/env node

import fs from "node:fs"
import path from "node:path"

const rootDir = process.cwd()
const demosDir = path.join(rootDir, "src/components/demos")
const demoIndexPath = path.join(demosDir, "index.tsx")
const docsNavPath = path.join(rootDir, "src/data/docs-nav.ts")
const componentDataPaths = [
  "src/data/components.ts",
  "src/data/components-phase2.ts",
  "src/data/components-phase3.ts",
  "src/data/components-phase4.ts",
  "src/data/components-ai.ts",
]

const errors = []

function fail(list) {
  console.error("\nDemo verification failed:\n")
  for (const error of list) {
    console.error(`  - ${error}`)
  }
  console.error("")
  process.exit(1)
}

if (!fs.existsSync(demosDir)) {
  fail(["Missing src/components/demos directory"])
}

if (!fs.existsSync(demoIndexPath)) {
  fail(["Missing src/components/demos/index.tsx"])
}

const demoIndexSource = fs.readFileSync(demoIndexPath, "utf8")
const registryMatch = demoIndexSource.match(
  /export const DEMO_REGISTRY = \{([\s\S]*?)\} satisfies/
)

if (!registryMatch) {
  fail(["Could not parse DEMO_REGISTRY from src/components/demos/index.tsx"])
}

const registeredIds = new Set(
  [...registryMatch[1].matchAll(/"([^"]+)"\s*:/g)].map((m) => m[1])
)

const diskDemoFiles = fs
  .readdirSync(demosDir)
  .filter((name) => name.endsWith(".tsx") && name !== "index.tsx")
  .map((name) => name.replace(/\.tsx$/, ""))
const diskDemoSet = new Set(diskDemoFiles)

// 1. Every registered demo must have a matching .tsx file
for (const id of registeredIds) {
  if (!diskDemoSet.has(id)) {
    errors.push(
      `Registered demo "${id}" is missing file src/components/demos/${id}.tsx`
    )
  }
}

// 2. Every demo file on disk must be registered
for (const id of diskDemoSet) {
  if (!registeredIds.has(id)) {
    errors.push(
      `Demo file src/components/demos/${id}.tsx is not registered in DEMO_REGISTRY`
    )
  }
}

// Collect slugs explicitly marked with `hasDemo: false`
const demoOptionalSlugs = new Set()
for (const relPath of componentDataPaths) {
  const fullPath = path.join(rootDir, relPath)
  const content = fs.readFileSync(fullPath, "utf8")
  for (const match of content.matchAll(
    /slug:\s*"([^"]+)"[\s\S]{0,160}?hasDemo:\s*false/g
  )) {
    demoOptionalSlugs.add(match[1])
  }
}

// 3. Every component slug must have a primary "${slug}-demo" unless marked hasDemo: false
const docsNavSource = fs.readFileSync(docsNavPath, "utf8")
const slugMatch = docsNavSource.match(
  /export const COMPONENT_SLUGS = \[([\s\S]*?)\] as const/
)
if (!slugMatch) {
  errors.push("Could not parse COMPONENT_SLUGS from src/data/docs-nav.ts")
} else {
  const slugs = [...slugMatch[1].matchAll(/"([^"]+)"/g)].map((m) => m[1])
  for (const slug of slugs) {
    if (demoOptionalSlugs.has(slug)) continue
    const demoId = `${slug}-demo`
    if (!registeredIds.has(demoId)) {
      errors.push(
        `Component "${slug}" is missing primary demo "${demoId}" in DEMO_REGISTRY`
      )
    }
    if (!diskDemoSet.has(demoId)) {
      errors.push(
        `Component "${slug}" is missing file src/components/demos/${demoId}.tsx`
      )
    }
  }
}

// 4. Every example id across component doc files must exist & be registered
const exampleIds = new Set()
for (const relPath of componentDataPaths) {
  const fullPath = path.join(rootDir, relPath)
  const content = fs.readFileSync(fullPath, "utf8")
  for (const examplesBlock of content.matchAll(
    /examples:\s*\[([\s\S]*?)\],\s*\n\s*props:/g
  )) {
    for (const idMatch of examplesBlock[1].matchAll(/\bid:\s*"([^"]+)"/g)) {
      const exampleId = idMatch[1]
      exampleIds.add(exampleId)
      if (!registeredIds.has(exampleId)) {
        errors.push(
          `Example "${exampleId}" (${relPath}) is missing from DEMO_REGISTRY`
        )
      }
      if (!diskDemoSet.has(exampleId)) {
        errors.push(
          `Example "${exampleId}" (${relPath}) is missing file src/components/demos/${exampleId}.tsx`
        )
      }
    }
  }
}

// 5. System demos (Progressive Blur)
if (!registeredIds.has("progressive-blur-demo")) {
  errors.push('System demo "progressive-blur-demo" is missing from DEMO_REGISTRY')
}

if (errors.length > 0) {
  fail(errors)
}

console.log(
  `Demo verification passed: ${registeredIds.size} registered demos (${diskDemoSet.size} files, ${exampleIds.size} example demos, zero drift).`
)
