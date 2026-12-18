// Loaded only in the installer subprocess. Keep the real terminal attached so
// prompts, raw input, resize events and cursor movement work without a PTY.
import { writeSync } from "node:fs"
import { engineOutput, failure } from "./terminal.mjs"
import { presetFetch } from "./preset.mjs"
import { registry, deduplicateRegistryFetch } from "./registry.mjs"

process.env.REGISTRY_URL = registry
globalThis.fetch = presetFetch(deduplicateRegistryFetch(globalThis.fetch))

// fd 3 carries only the missing requested name. Keep stdout/stderr attached to the TTY.
const render = engineOutput(process.argv.slice(2),
  name => writeSync(3, name))
for (const stream of [process.stdout, process.stderr]) {
  const write = stream.write.bind(stream)
  stream.write = (chunk, ...args) => write(render(chunk), ...args)
}

if (process.argv[2] === "add") {
  try {
    const { planConflicts } = await import("./conflicts.mjs")
    const plan = await planConflicts(process.argv.slice(2), globalThis.fetch)
    if (!plan) process.exit(0)
    globalThis.fetch = plan.request
    if (plan.replace) process.argv.push("--overwrite")
  } catch (error) {
    console.error(failure(error.message))
    process.exit(1)
  }
}
