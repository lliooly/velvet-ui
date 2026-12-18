#!/usr/bin/env node

import { createRequire } from "node:module"
import { failure } from "./terminal.mjs"
import { createProgram } from "./commands.mjs"

const { version } = createRequire(import.meta.url)("./package.json")

let install
async function run(options) {
  install ??= (await import("./engine.mjs")).createInstaller()
  return install(options)
}

createProgram({ version, run }).parseAsync().catch(error => {
  console.error(failure(error.message))
  process.exitCode = 1
})
