import fs from "node:fs"
import path from "node:path"

import type { ComponentSlug } from "@/data/docs-nav"

/**
 * Reads a Phase 1 UI component's live source file from `src/components/ui/`.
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

/**
 * Reads the Velvet Motion Core source file (`src/lib/motion.tsx`).
 */
export function readMotionCoreSource(): string {
  const fullPath = path.join(process.cwd(), "src", "lib", "motion.tsx")
  try {
    return fs.readFileSync(fullPath, "utf8").trimEnd()
  } catch {
    return "// Unable to read src/lib/motion.tsx"
  }
}
