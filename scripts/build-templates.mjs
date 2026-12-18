import { mkdirSync, writeFileSync } from "node:fs"
import { templateIds } from "../packages/cli/templates.mjs"
import { encodeTemplate } from "./templates.mjs"

mkdirSync("public/templates", { recursive: true })
for (const id of templateIds) {
  writeFileSync(`public/templates/${id}.json.gz`, encodeTemplate(id))
}
