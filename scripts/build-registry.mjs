import { cpSync, mkdirSync, mkdtempSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { buildRegistry } from "./registry.mjs"

// Never serve the intermediate files with unresolved local dependency names.
const staging = mkdtempSync(join(tmpdir(), "velvet-registry-"))
try {
  buildRegistry(staging, "inherit")
  mkdirSync("public/r", { recursive: true })
  cpSync(staging, "public/r", { recursive: true })
} finally {
  rmSync(staging, { recursive: true, force: true })
}
