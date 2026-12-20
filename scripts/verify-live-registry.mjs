import { readFileSync } from "node:fs"
import { templateIds, templateUrl } from "../packages/cli/templates.mjs"
import { presetUrl } from "../packages/cli/preset.mjs"
import { registry } from "../packages/cli/registry.mjs"
import { verifyDeployment } from "./live-registry.mjs"
import { templateFiles } from "./templates.mjs"

// Read local inputs before retrying. Missing or invalid release files must fail immediately.
function jsonResource(url) {
  const expected = JSON.parse(readFileSync("public" + new URL(url).pathname, "utf8"))
  return { url, expected }
}

const index = jsonResource(`${registry}/registry.json`)
const { items } = index.expected
await verifyDeployment([
  jsonResource(presetUrl),
  index,
  ...templateIds.map(template => ({
    template, url: templateUrl(template), expected: templateFiles(template),
  })),
  // A source-only change can leave registry.json identical.
  ...items.map(item => jsonResource(`${registry}/${item.name}.json`)),
])
console.log(`Verified the Velvet preset, ${templateIds.length} templates and ${items.length} items at ${registry}.`)
