import { lstatSync, mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from "node:fs"
import { randomUUID } from "node:crypto"
import { dirname, isAbsolute, join, sep } from "node:path"

function directory(path) {
  const stat = lstatSync(path, { throwIfNoEntry: false })
  if (stat && !stat.isDirectory()) throw new Error(`Expected a directory: ${path}`)
  return Boolean(stat)
}

// Refuse symlinks in every path segment, including dangling destinations.
export function checkSourcePath(root, file) {
  if (!file || isAbsolute(file) || file.split(sep).includes("..")) {
    throw new Error(`Invalid path outside the project: ${file}`)
  }
  let dir = root
  for (const part of file.split(sep).slice(0, -1)) {
    dir = join(dir, part)
    if (!directory(dir)) return null
  }
  const path = join(root, file)
  const stat = lstatSync(path, { throwIfNoEntry: false })
  if (!stat) return null
  if (!stat.isFile()) throw new Error(`Expected a regular file: ${path}`)
  return path
}

export function readSource(root, file) {
  const path = checkSourcePath(root, file)
  return path ? readFileSync(path) : null
}

export function writeSource(path, data) {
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
