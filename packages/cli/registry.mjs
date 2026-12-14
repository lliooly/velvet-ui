import { registryItemSchema, registrySchema } from "shadcn/schema"

export const registry = "https://velvet.shishishi.cc/r"

function slugFor(name) {
  const slug = name.replace(/^@velvet\//, "")
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug === "registry") {
    throw new Error(`Invalid component "${name}". Run velvet-cli list to see available names.`)
  }
  return slug
}

export function componentUrls(names) {
  return [...new Set(names.map(name => `${registry}/${slugFor(name)}.json`))]
}

async function load(name, schema) {
  const url = `${registry}/${name}.json`
  let response
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(15000) })
  } catch (error) {
    const reason = error.name === "TimeoutError" ? "timed out" : error.cause?.code ?? error.message
    throw new Error(`Cannot reach ${url} (${reason}). Check your connection and retry.`)
  }
  if (!response.ok) throw new Error(`Cannot load ${url} (HTTP ${response.status}).`)
  const result = schema.safeParse(await response.json().catch(() => null))
  if (!result.success) throw new Error(`Invalid registry response from ${url}.`)
  return result.data
}

export async function listItems() {
  const { items } = await load("registry", registrySchema)
  if (!items?.length) throw new Error("The Velvet registry is empty.")
  return items.sort((a, b) => a.name.localeCompare(b.name))
}

export async function viewItem(name) {
  const item = await load(slugFor(name), registryItemSchema)
  if (item.name !== slugFor(name)) throw new Error(`Unexpected registry item for ${name}.`)
  return item
}

export function searchItems(items, terms, type) {
  const words = terms.join(" ").toLowerCase().trim().split(/\s+/)
  return items.filter(item => {
    if (type && item.type !== `registry:${type}`) return false
    const text = [item.name, item.title, item.description].join(" ").toLowerCase()
    return words.every(word => text.includes(word))
  })
}

// Keep suggestions tied to the live registry, including newly added components.
function distance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let previous = row[0]
    row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const cost = previous + Number(a[i - 1] !== b[j - 1])
      previous = row[j]
      row[j] = Math.min(cost, row[j - 1] + 1, row[j] + 1)
    }
  }
  return row[b.length]
}

export function resolveNames(names, items) {
  const available = new Set(items.map(item => item.name))
  const slugs = [...new Set(names.map(slugFor))]
  for (const slug of slugs) {
    if (available.has(slug)) continue
    const matches = [...available]
      .filter(name => name.includes(slug) || distance(slug, name) <= 2)
      .slice(0, 3)
    const hint = matches.length ? `Did you mean ${matches.join(", ")}?` : "Run velvet-cli list."
    throw new Error(`Unknown Velvet component "${slug}". ${hint}`)
  }
  return slugs
}
