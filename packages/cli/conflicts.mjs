import { copyFileSync, constants, existsSync, readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { basename, dirname, join, relative, resolve } from "node:path"
import prompts from "prompts"
import { registryItemSchema } from "shadcn/schema"
import { registry } from "./registry.mjs"

// Resolve the same parser and path helpers as the pinned installer.
const engine = createRequire(import.meta.resolve("shadcn"))
const { parse } = engine("@babel/parser")
const { createTwoFilesPatch } = engine("diff")
const { getConfig } = engine("@shadcn/registry/internal/get-config")
const { resolveFilePath } = engine("@shadcn/registry/internal/updaters/update-files")
const { transform } = engine("@shadcn/registry/internal/transformers/index")
const { isContentSame } = engine("@shadcn/registry/internal/compare")

const moduleName = path => path.replace(/^src\//, "@/").replace(/\.tsx?$/, "")
const alternate = path => path.replace(/[^/]+$/, name => "velvet-" + name)
const marker = path => "// @velvet-cli " + path

// Keep original exports for internal consumers and add prefixed public aliases.
// Only edit actual module specifiers, never JSX text, literals or comments.
export function rewriteFile(file, copies) {
  if (!copies.size) return file
  const copy = copies.has(moduleName(file.path))
  const body = parse(file.content, { sourceType: "module", plugins: ["typescript", "jsx"] }).program.body
  let content = file.content
  const aliases = []
  function expose(local, name, type) {
    if (!name || !/^[A-Z]/.test(name) || name.startsWith("Velvet")) return
    aliases.push(`${type ? "type " : ""}${local} as Velvet${name}`)
  }
  for (const node of body.toReversed()) {
    if (node.source && copies.has(node.source.value)) {
      const { start, end, value } = node.source
      content = content.slice(0, start + 1) + alternate(value) + content.slice(end - 1)
    }
    if (!copy || node.type !== "ExportNamedDeclaration" || node.source) continue
    for (const spec of node.specifiers) {
      expose(spec.local.name, spec.exported.name, node.exportKind === "type" || spec.exportKind === "type")
    }
    const declaration = node.declaration
    if (declaration?.id) expose(declaration.id.name, declaration.id.name, node.exportKind === "type")
    for (const { id } of declaration?.declarations ?? []) expose(id.name, id.name, false)
  }
  if (!copy) return { ...file, content }
  if (aliases.length) content += `\nexport { ${aliases.join(", ")} }\n`
  return { ...file, path: alternate(file.path), content: content.trimEnd() + "\n" + marker(file.path) + "\n" }
}

async function collectItems(urls, request) {
  const items = new Map()
  const pending = new Set(urls)
  while (pending.size) {
    const batch = [...pending]
    pending.clear()
    const results = await Promise.all(batch.map(async url => {
      const response = await request(url)
      if (!response.ok) return null
      return registryItemSchema.parse(await response.json())
    }))
    for (const [index, item] of results.entries()) {
      if (!item) return null // Let the engine report missing items.
      items.set(batch[index], item)
    }
    for (const item of results) {
      for (const dep of item.registryDependencies ?? []) {
        if (!dep.startsWith(registry + "/")) throw new Error("Unexpected external Velvet dependency.")
        if (!items.has(dep)) pending.add(dep)
      }
    }
  }
  const ordered = new Map()
  const visiting = new Set()
  function visit(url) {
    if (ordered.has(url)) return
    if (visiting.has(url)) throw new Error("Circular Velvet dependency.")
    visiting.add(url)
    const item = items.get(url)
    for (const dep of item.registryDependencies ?? []) visit(dep)
    visiting.delete(url)
    ordered.set(url, item)
  }
  for (const url of urls) visit(url)
  return ordered
}

function backupFile(target) {
  for (let number = 0; ; number++) {
    const destination = target + (number ? "." + number : "") + ".bak"
    try {
      copyFileSync(target, destination, constants.COPYFILE_EXCL)
      return destination
    } catch (error) {
      if (error.code !== "EEXIST") throw error
    }
  }
}

async function reviewFile(ask, filename, alternateName, current, incoming) {
  const choices = [
    { title: "View diff", value: "diff" },
    { title: "Backup & replace", description: "Save the original alongside this file", value: "backup" },
    { title: "Replace", description: "Overwrite without a backup", value: "replace" },
    { title: "Skip", description: "Keep this file and continue", value: "skip" },
    { title: "Cancel", description: "Stop the entire installation", value: "cancel" },
  ]
  if (alternateName) choices.unshift({ title: "Keep both", description: alternateName, value: "copy" })
  for (;;) {
    const { choice } = await ask({
      type: "select", name: "choice", message: `${filename} differs from Velvet.`, choices, initial: 0,
    })
    if (choice !== "diff") return choice
    console.log(createTwoFilesPatch("local/" + filename, "velvet/" + filename, current, incoming))
  }
}

export async function planConflicts(args, request, ask = prompts, interactive = Boolean(process.stdin.isTTY)) {
  const option = flag => args.includes(flag) ? args[args.indexOf(flag) + 1] : undefined
  const cwd = resolve(option("--cwd") ?? option("-c") ?? ".")
  if (!existsSync(join(cwd, "components.json"))) return { request }
  const config = await getConfig(cwd)
  if (!config) return { request }
  const path = option("--path") ?? option("-p")
  const preview = ["--dry-run", "--diff", "--view"].some(flag => args.includes(flag))
  const prompt = interactive && !preview && !args.includes("--overwrite")
  const urls = args.filter(arg => arg.startsWith(registry + "/"))
  const items = await collectItems(urls, request)
  if (!items) return { request }
  const copies = new Set()
  const files = new Map()
  let replace = false
  const backups = new Set()
  const skipped = new Set()
  for (const item of items.values()) {
    for (const file of item.files ?? []) files.set(file.path, file)
  }

  // Resolve dependencies first so parents compare against their final imports.
  const snapshots = new Map()
  for (const file of files.values()) {
    let target = resolveFilePath(file, config, { path })
    if (!config.tsx) target = target.replace(/\.ts(x?)$/, ".js$1")
    const sibling = join(dirname(target), "velvet-" + basename(target))
    const occupied = existsSync(sibling)
    const owned = occupied && readFileSync(sibling, "utf8").split(/\r?\n/).includes(marker(file.path))
    if (owned) {
      copies.add(moduleName(file.path))
      target = sibling
    }
    if (!prompt) continue
    snapshots.set(target, existsSync(target) ? readFileSync(target, "utf8") : null)
    if (snapshots.get(target) === null) continue
    const candidate = rewriteFile(file, copies)
    const incoming = await transform({ filename: candidate.path, raw: candidate.content, config, transformJsx: !config.tsx })
    const current = snapshots.get(target)
    if (isContentSame(current, incoming) || isContentSame(current, candidate.content)) continue
    const choice = await reviewFile(ask, relative(cwd, target), occupied ? null : basename(sibling), current, incoming)
    if (choice === "copy" && !occupied) {
      snapshots.set(sibling, null)
      copies.add(moduleName(file.path))
    } else if (choice === "replace" || choice === "backup") {
      if (choice === "backup") backups.add(target)
      replace = true
    } else if (choice === "skip") {
      skipped.add(file.path)
    } else return null
  }
  for (const [file, before] of snapshots) {
    const after = existsSync(file) ? readFileSync(file, "utf8") : null
    if (before !== after) throw new Error(`${relative(cwd, file)} changed during review. Run add again.`)
  }
  // The installer has one overwrite flag for the entire invocation. Omit
  // skipped files from every item, including duplicates in shared dependencies.
  for (const item of items.values()) {
    item.files = item.files?.filter(file => !skipped.has(file.path)).map(file => rewriteFile(file, copies))
  }
  if (skipped.size && skipped.size === files.size) return null
  // Wait for every decision, including Cancel, before writing any backup.
  for (const target of backups) {
    const destination = backupFile(target)
    if (!args.includes("--silent")) console.log(`Saved backup: ${relative(cwd, destination)}`)
  }
  return {
    replace,
    request: (input, options) => items.has(input)
      ? Promise.resolve(Response.json(items.get(input)))
      : request(input, options),
  }
}
