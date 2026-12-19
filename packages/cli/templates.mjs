import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { gunzipSync } from "node:zlib"
import { fetchVelvet, registry } from "./registry.mjs"

export const frameworks = ["next", "vite", "start", "react-router", "astro"]
export const templateIds = frameworks.flatMap(name => [name + "-app", name + "-monorepo"])

export function templateUrl(id) {
  if (!templateIds.includes(id)) throw new Error("Unknown Velvet template.")
  return new URL(`/templates/${id}.json.gz`, registry).href
}

export async function downloadTemplate(id, request = fetchVelvet) {
  const url = templateUrl(id)
  const response = await request(url)
  if (!response.ok || !response.body) throw new Error(`Cannot download ${url} (HTTP ${response.status}).`)
  const chunks = []
  let size = 0
  for await (const chunk of response.body) {
    size += chunk.length
    if (size > 2 ** 20) throw new Error(`Template download too large: ${id}`)
    chunks.push(chunk)
  }
  let data
  try {
    const raw = gunzipSync(Buffer.concat(chunks), { maxOutputLength: 4 * 2 ** 20 })
    data = JSON.parse(raw.toString("utf8"))
  } catch {
    throw new Error(`Invalid Velvet template archive: ${id}`)
  }
  const files = data?.files
  if (data?.id !== id || data.version !== 1 || !files || typeof files["package.json"] !== "string"
    || Object.keys(files).length > 512) throw new Error(`Invalid Velvet template: ${id}`)
  for (const [path, text] of Object.entries(files)) {
    if (typeof text !== "string" || path.split("/").some(part =>
      !/^[a-zA-Z0-9_.-]+$/.test(part) || part.endsWith(".") || /^(\.git|node_modules)$/i.test(part)
    )) throw new Error(`Invalid file in Velvet template: ${id}`)
  }
  return files
}

export async function withTemplate(id, install) {
  const files = await downloadTemplate(id)
  const root = mkdtempSync(join(tmpdir(), "velvet-"))
  try {
    for (const [path, content] of Object.entries(files)) {
      const file = join(root, id, path)
      mkdirSync(dirname(file), { recursive: true })
      writeFileSync(file, content, { flag: "wx" })
    }
    return await install(root)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
}
