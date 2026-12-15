#!/usr/bin/env node

import { spawnSync } from "node:child_process"
import { createRequire } from "node:module"
import { fileURLToPath } from "node:url"
import { missingMessage } from "./registry.mjs"
import { failure } from "./terminal.mjs"
import { createProgram } from "./commands.mjs"

const { version } = createRequire(import.meta.url)("./package.json")

async function run(args, action = args[0]) {
  // The pinned shadcn package exposes its executable as its root entry.
  const entry = fileURLToPath(import.meta.resolve("shadcn"))
  const adapter = new URL("./engine.mjs", import.meta.url)
  const result = spawnSync(process.execPath, ["--import", adapter.href, entry, ...args], {
    stdio: ["inherit", "inherit", "inherit", "pipe"],
    env: { ...process.env, VELVET_CLI_ACTION: action },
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
