import { lstatSync, mkdirSync, readFileSync, readdirSync, renameSync, unlinkSync, writeFileSync } from "node:fs"
import { randomUUID } from "node:crypto"
import { createRequire } from "node:module"
import { basename, dirname, join, relative, sep } from "node:path"
import { backupIds, projectRoot, removeBackups, saveBackups } from "./backups.mjs"
import { projectDirectory } from "./project.mjs"

const engine = createRequire(import.meta.resolve("shadcn"))
const { createTwoFilesPatch } = engine("diff")

function directory(path) {
  const stat = lstatSync(path, { throwIfNoEntry: false })
  if (stat && !stat.isDirectory()) throw new Error(`Expected a directory: ${path}`)
  return Boolean(stat)
}

function listFiles(batch, dir = batch) {
  const files = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isSymbolicLink() || [".git", ".velvet", "node_modules"].includes(entry.name)) {
      throw new Error(`Unsafe backup entry: ${path}`)
    }
    if (entry.isDirectory()) files.push(...listFiles(batch, path))
    else if (entry.isFile() && /\.[jt]sx?$/.test(entry.name)) files.push(relative(batch, path))
  }
  return files.sort()
}

function matchFile(files, name) {
  const exact = files.find(file => file.split(sep).join("/") === name || file === name)
  if (exact) return exact
  const slug = name.replace(/^@velvet\//, "")
  const matches = files.filter(file => {
    const stem = basename(file).replace(/\.[jt]sx?$/, "")
    return basename(file) === slug || stem === slug || stem === "velvet-" + slug
  })
  if (!matches.length) throw new Error(`No backup for ${name} in the selected batch.`)
  if (matches.length > 1) throw new Error(`Multiple matches for ${name}. Specify a path: ${matches.join(", ")}`)
  return matches[0]
}

// Refuse symlinks in every path segment, including dangling destinations.
function readSource(root, file) {
  let dir = root
  for (const part of file.split(sep).slice(0, -1)) {
    dir = join(dir, part)
    if (!directory(dir)) return null
  }
  const path = join(root, file)
  const stat = lstatSync(path, { throwIfNoEntry: false })
  if (!stat) return null
  if (!stat.isFile()) throw new Error(`Expected a regular file: ${path}`)
  return readFileSync(path)
}

function writeSource(path, data) {
  mkdirSync(dirname(path), { recursive: true })
  const temp = join(dirname(path), ".velvet-" + randomUUID())
  const mode = lstatSync(path, { throwIfNoEntry: false })?.mode
  try {
    writeFileSync(temp, data, { flag: "wx", mode })
    renameSync(temp, path)
  } catch (error) {
    if (error.code !== "EEXIST" && lstatSync(temp, { throwIfNoEntry: false })) unlinkSync(temp)
    throw error
  }
}

function apply(root, changes) {
  for (const { file, current } of changes) {
    const now = readSource(root, file)
    if (now === null ? current !== null : !current || !now.equals(current)) {
      throw new Error(`${file} changed during review. Run restore again.`)
    }
  }
  const existing = changes.filter(change => change.current).map(change => join(root, change.file))
  if (existing.length) console.log(`Saved backup: ${relative(root, saveBackups(root, existing))}`)
  const written = []
  try {
    for (const change of changes) {
      writeSource(join(root, change.file), change.saved)
      written.push(change)
    }
  } catch (error) {
    for (const { file, current } of written.reverse()) {
      if (current) writeSource(join(root, file), current)
      else unlinkSync(join(root, file))
    }
    throw error
  }
  console.log(`Restored ${changes.length} file(s).`)
}

async function clean(root, ids, options, { interactive, ask }) {
  if (options.from && options.all) throw new Error("Use --from or --all separately for cleanup.")
  if (options.from && !ids.includes(options.from)) throw new Error("Unknown backup ID. Run velvet-cli restore --list.")
  if (!ids.length) return console.log("No backups to clean.")
  let selected = options.all ? ids : options.from ? [options.from] : []
  if (!selected.length) {
    if (!interactive) throw new Error("Choose backups with --from <id> or --all.")
    const { selection } = await ask({
      type: "multiselect", name: "selection", message: "Which backups should be deleted?",
      min: 1, choices: ids.map(value => ({ title: value, value })),
    })
    if (!selection?.length) return
    selected = selection
  }
  console.log("Backups to delete:")
  for (const id of selected) console.log("  " + id)
  if (options.dryRun) return
  if (!options.yes) {
    if (!interactive) throw new Error("Use --dry-run to preview or --yes to confirm deletion.")
    const { confirm } = await ask({
      type: "confirm", name: "confirm", message: "Permanently delete these backups?", initial: false,
    })
    if (!confirm) return
  }
  removeBackups(root, selected)
  console.log(`Deleted ${selected.length} backup(s).`)
}

export async function restore(names, options, { interactive, ask }) {
  if (names.length && options.all) throw new Error("Use component names or --all separately.")
  const root = projectRoot(projectDirectory(options.cwd))
  const backups = join(root, ".velvet", "backups")
  const ids = backupIds(root)
  if (options.clean) {
    if (names.length || options.list || options.diff) throw new Error("Use --clean without component names, --list or --diff.")
    return clean(root, ids, options, { interactive, ask })
  }
  if (!ids.length) throw new Error("No Velvet backups found in this project.")
  if (options.list) {
    for (const id of ids) console.log(id, listFiles(join(backups, id)).join(", "))
    return
  }
  let id = options.from
  if (!id && interactive) {
    const answer = await ask({
      type: "select", name: "id", message: "Which backup would you like to restore?",
      choices: ids.map(value => ({ title: value, value })),
    })
    if (!answer.id) return
    id = answer.id
  }
  id ??= ids[0]
  if (!ids.includes(id)) throw new Error("Unknown backup ID. Run velvet-cli restore --list.")
  const batch = join(backups, id)
  const files = listFiles(batch)
  if (!files.length) throw new Error("No component files in this backup.")
  let selected = options.all ? files : [...new Set(names.map(name => matchFile(files, name)))]
  if (!selected.length) {
    if (!interactive) throw new Error("Specify component names or --all.")
    const { selection } = await ask({
      type: "multiselect", name: "selection", message: "Restore all files or select individual files",
      min: 1, choices: [{ title: "All files", value: "*" }, ...files.map(value => ({ title: value, value }))],
    })
    if (!selection?.length) return
    selected = selection.includes("*") ? files : selection
  }
  const changes = []
  console.log(`Backup: ${id}`)
  for (const file of selected) {
    const current = readSource(root, file)
    const saved = readSource(batch, file)
    if (!saved) throw new Error(`Backup file missing: ${file}`)
    if (current?.equals(saved)) continue
    changes.push({ file, current, saved })
    console.log(`  ${current ? "Replace" : "Create"} ${file}`)
    if (options.diff || (interactive && !options.yes && !options.dryRun)) {
      console.log(createTwoFilesPatch("current/" + file, "backup/" + file, current?.toString() ?? "", saved.toString()))
    }
  }
  if (!changes.length) return console.log("Already up to date.")
  if (options.diff || options.dryRun) return
  if (!options.yes) {
    if (!interactive) throw new Error("Use --diff to preview or --yes to confirm restoration.")
    const { confirm } = await ask({
      type: "confirm", name: "confirm", message: "Back up current files and restore these changes?", initial: false,
    })
    if (!confirm) return
  }
  apply(root, changes)
}
