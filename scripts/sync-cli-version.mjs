import { readFileSync, writeFileSync } from "node:fs"

const root = new URL("../package.json", import.meta.url)
const cli = new URL("../packages/cli/package.json", import.meta.url)
const readme = new URL("../README.md", import.meta.url)
const { version } = JSON.parse(readFileSync(root, "utf8"))
const source = readFileSync(cli, "utf8")
const updated = source.replace(/^(  "version": )"[^"]+"/m, `$1"${version}"`)
if (!version || JSON.parse(updated).version !== version) {
  throw new Error("Could not synchronize packages/cli/package.json with the root version.")
}
const docs = readFileSync(readme, "utf8")
const marker = "<!-- velvet-version -->"
if (!docs.includes(marker)) throw new Error("Missing Velvet version marker in README.md.")
const updatedDocs = docs.replace(/<!-- velvet-version -->[^<\n]*/, marker + version)
if (source !== updated) writeFileSync(cli, updated)
if (docs !== updatedDocs) writeFileSync(readme, updatedDocs)
console.log(`velvet-cli@${version}`)

// Keep offline component discovery aligned with this version of the library.
const { items } = JSON.parse(readFileSync(new URL("../src/components/ui/registry.json", import.meta.url), "utf8"))
const names = items.filter(item => item.type === "registry:ui").map(item => item.name).sort()
writeFileSync(new URL("ui-names.json", cli), JSON.stringify(names, null, 2) + "\n")
