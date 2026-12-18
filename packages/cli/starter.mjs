import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { join } from "node:path"

export function templateSource(root = new URL("../../", import.meta.url)) {
  // Only the source checkout contains the sibling templates directory.
  const local = existsSync(new URL("templates/next-app/package.json", root))
    && existsSync(new URL("packages/cli/starter.mjs", root))
  return {
    SHADCN_TEMPLATE_DIR: local ? fileURLToPath(new URL("templates/", root)) : "",
    SHADCN_GITHUB_URL: "https://github.com/lliooly/velvet-ui.git",
  }
}

const entries = {
  next: "app/page.tsx",
  vite: "src/App.tsx",
  start: "src/routes/index.tsx",
  "react-router": "app/routes/home.tsx",
  astro: "src/pages/index.astro",
}

export const starterItems = ["button", "slider", "switch"]

// Only called for a new, previously absent project directory.
export function writeStarter(app, template) {
  const entry = join(app, entries[template])
  if (!existsSync(entry)) throw new Error(`Cannot find the starter page at ${entry}.`)
  const config = JSON.parse(readFileSync(join(app, "components.json"), "utf8"))
  const ui = config.aliases?.ui ?? "@/components/ui"
  const example = readFileSync(new URL("./velvet-example.tsx", import.meta.url), "utf8")
    .replaceAll("@/components/ui/", () => ui + "/")
  const component = join(app, entries[template].split("/")[0], "velvet-example.tsx")
  writeFileSync(component, example, { flag: "wx" })
}
