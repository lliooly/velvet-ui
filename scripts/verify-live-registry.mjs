import { readFileSync } from "node:fs"
import { setTimeout as delay } from "node:timers/promises"
import { isDeepStrictEqual } from "node:util"
import { downloadTemplate, templateIds } from "../packages/cli/templates.mjs"
import { templateFiles } from "./templates.mjs"
import { presetUrl } from "../packages/cli/preset.mjs"
import { registry } from "../packages/cli/registry.mjs"

async function check(filename, url = `${registry}/${filename}`) {
  const expected = JSON.parse(readFileSync("public" + new URL(url).pathname, "utf8"))
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(15000) })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      if (!isDeepStrictEqual(await response.json(), expected)) {
        throw new Error("deployed JSON differs from this release")
      }
      return expected
    } catch (error) {
      if (attempt === 2) {
        throw new Error(`${url}: ${error.message}. Check the Registry deployment before retrying.`)
      }
      await delay(2000 * (attempt + 1))
    }
  }
}

// A source-only change can leave registry.json identical. Check the payloads too.
await check("velvet.json", presetUrl)
const { items } = await check("registry.json")
for (let i = 0; i < items.length; i += 6) {
  await Promise.all(items.slice(i, i + 6).map(item => check(`${item.name}.json`)))
}
console.log(`Verified ${items.length} deployed items at ${registry}.`)

for (const id of templateIds) {
  if (!isDeepStrictEqual(await downloadTemplate(id), templateFiles(id))) {
    throw new Error(`Deployed template differs from this release: ${id}`)
  }
}
console.log(`Verified ${templateIds.length} deployed Velvet templates.`)
