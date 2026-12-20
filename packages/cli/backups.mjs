import {
  constants, copyFileSync, existsSync, lstatSync, mkdirSync, mkdtempSync,
  readdirSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync,
} from "node:fs"
import { basename, dirname, isAbsolute, join, relative, sep } from "node:path"

export function projectRoot(cwd) {
  for (let dir = cwd; ; dir = dirname(dir)) {
    const manifest = join(dir, "package.json")
    if (existsSync(join(dir, "pnpm-workspace.yaml")) ||
        (existsSync(manifest) && JSON.parse(readFileSync(manifest, "utf8")).workspaces)) return dir
    if (existsSync(join(dir, ".git")) || dirname(dir) === dir) return cwd
  }
}

function inside(root, target) {
  const path = relative(root, target)
  return path && !isAbsolute(path) && path !== ".." && !path.startsWith(".." + sep)
}

const retention = 5
const batchId = /^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}\.\d{3}Z-[a-zA-Z0-9]{6}$/

export function backupIds(root) {
  const velvet = join(root, ".velvet")
  const backups = join(velvet, "backups")
  for (const dir of [velvet, backups]) {
    const stat = lstatSync(dir, { throwIfNoEntry: false })
    if (!stat) return []
    if (!stat.isDirectory()) throw new Error(`Expected a backup directory: ${dir}`)
  }
  return readdirSync(backups, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && batchId.test(entry.name))
    .map(entry => entry.name).sort().reverse()
}

export function removeBackups(root, ids) {
  const known = new Set(backupIds(root))
  if (ids.some(id => !known.has(id))) throw new Error("Backup selection changed. Run restore --list again.")
  for (const id of ids) rmSync(join(root, ".velvet", "backups", id), { recursive: true })
}

function nextStamp(root) {
  // A second save within the same millisecond must sort after the first.
  const latest = backupIds(root)[0]
  const last = latest ? Date.parse(latest.slice(0, 24).replace(/T(\d+)-(\d+)-/, "T$1:$2:")) : 0
  return new Date(Math.max(Date.now(), (last || 0) + 1)).toISOString().replaceAll(":", "-")
}

export function saveBackups(cwd, targets) {
  const root = projectRoot(cwd)
  const realRoot = realpathSync(root)
  for (const target of targets) {
    if (!inside(root, target) || !inside(realRoot, realpathSync(target))) {
      throw new Error(`Cannot back up a file outside the project: ${target}`)
    }
  }
  const velvet = join(root, ".velvet")
  const backups = join(velvet, "backups")
  for (const dir of [velvet, backups]) {
    mkdirSync(dir, { recursive: true, mode: 0o700 })
    if (!lstatSync(dir).isDirectory()) throw new Error(`Expected a backup directory: ${dir}`)
  }
  // Keep local source snapshots out of Git without editing the project's ignore rules.
  try {
    writeFileSync(join(backups, ".gitignore"), "*\n", { flag: "wx" })
  } catch (error) {
    if (error.code !== "EEXIST") throw error
  }
  const staging = mkdtempSync(join(backups, ".pending-"))
  let batch
  try {
    for (const target of targets) {
      const destination = join(staging, relative(root, target))
      mkdirSync(dirname(destination), { recursive: true })
      copyFileSync(target, destination, constants.COPYFILE_EXCL)
    }
    batch = join(backups, nextStamp(root) + "-" + basename(staging).slice(-6))
    renameSync(staging, batch)
  } catch (error) {
    rmSync(staging, { recursive: true, force: true })
    throw error
  }
  try {
    const expired = backupIds(root).slice(retention)
    if (expired.length) removeBackups(root, expired)
  } catch (error) {
    console.warn(`Backup saved, but older backups could not be removed: ${error.message}`)
  }
  return batch
}
