// Loaded only in the installer subprocess. Keep the real terminal attached so
// prompts, raw input, resize events and cursor movement work without a PTY.
import { writeSync } from "node:fs"
import { engineOutput } from "./terminal.mjs"
import { deduplicateRegistryFetch } from "./registry.mjs"

globalThis.fetch = deduplicateRegistryFetch(globalThis.fetch)

// fd 3 carries only the missing requested name. Keep stdout/stderr attached to the TTY.
const render = engineOutput(process.argv.slice(2),
  name => writeSync(3, name))
for (const stream of [process.stdout, process.stderr]) {
  const write = stream.write.bind(stream)
  stream.write = (chunk, ...args) => write(render(chunk), ...args)
}
