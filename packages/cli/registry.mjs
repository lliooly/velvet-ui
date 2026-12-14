export const registry = "https://velvet.shishishi.cc/r"

export function componentUrls(names) {
  const urls = new Set()
  for (const name of names) {
    const slug = name.replace(/^@velvet\//, "")
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug === "registry") {
      throw new Error(`Invalid component "${name}". Run velvet-cli list to see available names.`)
    }
    urls.add(`${registry}/${slug === "trace" ? "stack-trace" : slug}.json`)
  }
  return [...urls]
}

export async function listItems() {
  const response = await fetch(`${registry}/registry.json`, {
    signal: AbortSignal.timeout(15000),
  })
  if (!response.ok) throw new Error(`Cannot load ${registry} (HTTP ${response.status}).`)
  const { items } = await response.json()
  return items.sort((a, b) => a.name.localeCompare(b.name))
}
