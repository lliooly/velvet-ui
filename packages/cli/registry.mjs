import { setTimeout as delay } from "node:timers/promises"
import { registryItemSchema, registrySchema } from "shadcn/schema"

export const registry = "https://velvet.shishishi.cc/r"

function slugFor(name) {
  const slug = name.replace(/^@velvet\//, "")
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug === "registry") {
    throw new Error(`Invalid component "${name}". Run velvet-cli list to see available names.`)
  }
  return slug
}

export function componentNames(names) {
  return [...new Set(names.map(slugFor))]
}

export function componentUrls(names) {
  return componentNames(names).map(name => `${registry}/${name}.json`)
}

export async function fetchVelvet(url, request = fetch) {
  const signal = AbortSignal.timeout(15000)
  let response
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      response = await request(url, { signal })
      if (attempt || ![502, 503, 504].includes(response.status)) break
      await response.body?.cancel()
    } catch (error) {
      if (attempt || signal.aborted) {
        const reason = signal.aborted ? "timed out" : error.cause?.code ?? error.message
        throw new Error(`Cannot reach ${url} (${reason}). Check your connection and retry.`)
      }
    }
    await delay(250)
  }
  return response
}

async function load(name, schema) {
  const url = `${registry}/${name}.json`
  const response = await fetchVelvet(url)
  if (response.status === 404 && name !== "registry") {
    throw new Error(await missingMessage(name))
  }
  if (!response.ok) throw new Error(`Cannot load ${url} (HTTP ${response.status}).`)
  const result = schema.safeParse(await response.json().catch(() => null))
  if (!result.success) throw new Error(`Invalid registry response from ${url}.`)
  return result.data
}

// Concurrent 404s from a multi-item view share one catalog lookup.
let pendingCatalog
export async function listItems() {
  pendingCatalog ??= load("registry", registrySchema).finally(() => {
    pendingCatalog = undefined
  })
  const { items } = await pendingCatalog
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

export async function missingMessage(slug) {
  const fallback = `Velvet component "${slug}" was not found. Run velvet-cli list.`
  let items
  try {
    items = await listItems()
  } catch {
    return fallback
  }
  if (items.some(item => item.name === slug)) {
    return `"${slug}" is listed but its source is unavailable. Try again after deployment.`
  }
  const matches = items.map(item => item.name)
    .filter(name => name.includes(slug) || distance(slug, name) <= 2)
    .slice(0, 3)
  return matches.length
    ? `Unknown Velvet component "${slug}". Did you mean ${matches.join(", ")}?`
    : fallback
}

// shadcn's initial item lookup and dependency resolution can use separate
// caches. Share only public item GETs for the lifetime of one engine process.
export function deduplicateRegistryFetch(fetchImpl) {
  const requests = new Map()
  return async (input, options = {}) => {
    if (typeof input !== "string" || !input.startsWith(`${registry}/`) ||
        !/^[a-z0-9-]+\.json$/.test(input.slice(registry.length + 1)) ||
        (options.method ?? "GET") !== "GET" || options.signal || options.cache) {
      return fetchImpl(input, options)
    }

    const headers = new Headers(options.headers)
    for (const name of headers.keys()) {
      if (name !== "accept" && name !== "user-agent") return fetchImpl(input, options)
    }

    const key = JSON.stringify([input, options.redirect, ...headers])
    let pending = requests.get(key)
    if (!pending) {
      pending = fetchImpl(input, options).then(response => {
        // A missing name should trigger one spelling lookup. Allow retries
        // for transient failures and let the engine handle redirects itself.
        if (response.status !== 200 && response.status !== 404) requests.delete(key)
        return response
      }).catch(error => {
        requests.delete(key)
        throw error
      })
      requests.set(key, pending)
    }
    // Each parser consumes its own stream, including concurrent callers.
    return (await pending).clone()
  }
}
