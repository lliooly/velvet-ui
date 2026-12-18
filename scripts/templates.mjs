import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { gzipSync } from "node:zlib"
import { templateIds } from "../packages/cli/templates.mjs"

export function templateFiles(id) {
  if (!templateIds.includes(id)) throw new Error("Unknown template.")
  const root = join("templates", id)
  const files = {}
  function visit(dir) {
    for (const entry of readdirSync(join(root, dir), { withFileTypes: true })) {
      if (/^(node_modules|\.git|\.next|\.turbo|dist|build|\.env.*|\.DS_Store)$/.test(entry.name)) continue
      const path = dir + entry.name
      if (entry.isDirectory()) visit(path + "/")
      else if (entry.isFile()) files[path] = readFileSync(join(root, path), "utf8")
      else throw new Error(`Unexpected template entry: ${path}`)
    }
  }
  visit("")
  return files
}

export function encodeTemplate(id) {
  return gzipSync(JSON.stringify({ version: 1, id, files: templateFiles(id) }))
}
