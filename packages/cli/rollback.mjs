import { unlinkSync } from "node:fs"
import { join, relative } from "node:path"
import { readSource, writeSource } from "./source.mjs"

const packageFiles = [
  "package.json", "package-lock.json", "npm-shrinkwrap.json", "pnpm-lock.yaml",
  "pnpm-workspace.yaml", "yarn.lock", "bun.lock", "bun.lockb", "deno.lock",
]

export function dependencyFiles(...directories) {
  return [...new Set(directories)].flatMap(dir => packageFiles.map(name => join(dir, name)))
}

function same(a, b) {
  return a === b || (a !== null && b !== null && a.equals(b))
}

// Capture each updater's own files just before it runs. Keep binary locks as bytes.
export async function withRollback(root, install) {
  const changes = []
  function read(target) {
    return readSource(root, relative(root, target))
  }

  async function track(targets, update) {
    const entries = targets.map(target => ({ target, before: read(target) }))
    changes.push(...entries)
    await update()
    // A later failure must not overwrite edits made after this step finished.
    for (const entry of entries) {
      const after = read(entry.target)
      entry.after = same(entry.before, after) ? entry.before : after
    }
  }

  try {
    await install(track)
  } catch (error) {
    const failures = []
    for (const { target, before, after } of changes.reverse()) {
      if (before === after) continue
      try {
        const current = read(target)
        if (same(current, before)) continue
        if (after !== undefined && !same(current, after)) throw new Error("File changed after installation step.")
        if (before === null) unlinkSync(target)
        else writeSource(target, before)
      } catch (failure) {
        failures.push(`${target}: ${failure.message}`)
      }
    }
    if (failures.length) {
      throw new Error(`${error.message}\nRollback incomplete. Check these files:\n${failures.join("\n")}`, { cause: error })
    }
    throw error
  }
}
