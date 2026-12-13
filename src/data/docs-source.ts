import fs from "node:fs"
import path from "node:path"

import type { ComponentSlug } from "@/data/docs-nav"
import type { DemoId } from "@/components/demos"

/**
 * Reads a UI component's live source file from `src/components/ui/`.
 * Statically scoped to `src/components/ui` so Turbopack only traces UI files.
 */
export function readUiComponentSource(slug: ComponentSlug): string {
  const fullPath = path.join(
    process.cwd(),
    "src",
    "components",
    "ui",
    `${slug}.tsx`
  )
  try {
    return fs.readFileSync(fullPath, "utf8").trimEnd()
  } catch {
    return `// Unable to read src/components/ui/${slug}.tsx`
  }
}

export type SystemUiFileSlug =
  | "progressive-blur"
  | "dark-mode"
  | "color-mode-picker"
  | "locale-switcher"

/**
 * Reads a System UI module's live source file from `src/components/ui/`.
 */
export function readSystemUiSource(slug: SystemUiFileSlug): string {
  const fullPath = path.join(
    process.cwd(),
    "src",
    "components",
    "ui",
    `${slug}.tsx`
  )
  try {
    return fs.readFileSync(fullPath, "utf8").trimEnd()
  } catch {
    return `// Unable to read src/components/ui/${slug}.tsx`
  }
}

export type SystemLibFileName =
  | "motion.tsx"
  | "theme-transition.ts"
  | "color-mode.tsx"
  | "i18n.tsx"

/**
 * Reads a System library module's live source file from `src/lib/`.
 */
export function readSystemLibSource(filename: SystemLibFileName): string {
  const fullPath = path.join(process.cwd(), "src", "lib", filename)
  try {
    return fs.readFileSync(fullPath, "utf8").trimEnd()
  } catch {
    return `// Unable to read src/lib/${filename}`
  }
}

/**
 * Reads a demo's live source file from `src/components/demos/`.
 * Statically scoped to `src/components/demos` so Turbopack only traces demo files.
 */
export function readDemoSource(demoId: DemoId): string {
  const fullPath = path.join(
    process.cwd(),
    "src",
    "components",
    "demos",
    `${demoId}.tsx`
  )
  try {
    return fs.readFileSync(fullPath, "utf8").trimEnd()
  } catch {
    return `// Unable to read src/components/demos/${demoId}.tsx`
  }
}

/**
 * Reads the Velvet Motion Core source file (`src/lib/motion.tsx`).
 */
export function readMotionCoreSource(): string {
  return readSystemLibSource("motion.tsx")
}
