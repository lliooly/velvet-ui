// Loaded only in the installer subprocess. Keep the real terminal attached so
// prompts, raw input, resize events and cursor movement work without a PTY.
import { engineOutput } from "./terminal.mjs"

const render = engineOutput(process.argv.slice(2), process.env.VELVET_CLI_ACTION)
delete process.env.VELVET_CLI_ACTION
for (const stream of [process.stdout, process.stderr]) {
  const write = stream.write.bind(stream)
  stream.write = (chunk, ...args) => write(render(chunk), ...args)
}
