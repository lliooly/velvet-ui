#!/usr/bin/env node

import { spawnSync } from "node:child_process"
import { createRequire } from "node:module"
import { fileURLToPath } from "node:url"
import { missingMessage } from "./registry.mjs"
import { withTemplate } from "./templates.mjs"
import { failure } from "./terminal.mjs"
import { createProgram } from "./commands.mjs"

const { version } = createRequire(import.meta.url)("./package.json")

async function run(args, template) {
  if (template) return withTemplate(template, root => invoke(args, root))
  return invoke(args)
}

async function invoke(args, root) {
  // The pinned shadcn package exposes its executable as its root entry.
  const entry = fileURLToPath(import.meta.resolve("shadcn"))
  const adapter = new URL("./engine.mjs", import.meta.url)
  const result = spawnSync(process.execPath, ["--import", adapter.href, entry, ...args], {
    env: args[0] === "init" ? { ...process.env, SHADCN_TEMPLATE_DIR: root ?? fileURLToPath(import.meta.url) } : process.env,
    stdio: ["inherit", "inherit", "inherit", "pipe"],
  })
  if (result.error) throw result.error
  if (result.status !== 0) {
    const missing = result.output[3]?.toString()
    if (missing) console.error(failure(await missingMessage(missing)))
    process.exitCode = result.status ?? 1
    return false
  }
  return true
}

createProgram({ version, run }).parseAsync().catch(error => {
  console.error(failure(error.message))
  process.exitCode = 1
})
