import { execFileSync } from "node:child_process"
import { readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { componentUrls } from "../packages/cli/registry.mjs"

// Local names belong to Velvet. Only the distributed JSON uses absolute URLs,
// so standalone shadcn installations need no namespace configuration.
export function resolveDependencies(item, names) {
  if (!item.registryDependencies) return item
  for (const name of item.registryDependencies) {
    if (!names.has(name)) throw new Error(`Unknown Velvet dependency: ${item.name} → ${name}`)
  }
  return { ...item, registryDependencies: componentUrls(item.registryDependencies) }
}

export function buildRegistry(directory, stdio = "pipe") {
  execFileSync(process.execPath, [
    fileURLToPath(import.meta.resolve("shadcn")), "build", "registry.json", "--output", directory,
  ], { stdio })

  const indexPath = join(directory, "registry.json")
  const index = JSON.parse(readFileSync(indexPath, "utf8"))
  const names = new Set(index.items.map(item => item.name))
  index.items = index.items.map(item => {
    const itemPath = join(directory, `${item.name}.json`)
    const payload = JSON.parse(readFileSync(itemPath, "utf8"))
    writeFileSync(itemPath, JSON.stringify(resolveDependencies(payload, names), null, 2))
    return resolveDependencies(item, names)
  })
  writeFileSync(indexPath, JSON.stringify(index, null, 2))
}
