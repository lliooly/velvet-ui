import { variables, fontPackage, fontFamily } from "./design.mjs"
import { iconDependencies } from "./icons.mjs"
import { registryItemSchema } from "shadcn/schema"
import { registry, fetchVelvet } from "./registry.mjs"

export const presetUrl = new URL("/presets/velvet.json", registry).href

export async function loadPreset({ rtl, pointer }) {
  const response = await fetchVelvet(presetUrl)
  if (!response.ok) throw new Error(`Cannot load Velvet preset (HTTP ${response.status}).`)
  const item = registryItemSchema.parse(await response.json())
  if (
    item.type !== "registry:base" ||
    item.name !== "velvet" ||
    !item.cssVars?.light ||
    !item.cssVars.dark ||
    !item.config
  ) {
    throw new Error("Invalid Velvet preset.")
  }
  if (rtl !== undefined) item.config.rtl = rtl
  if (pointer) {
    item.css["@layer base"]["button:not(:disabled), [role=button]:not(:disabled)"] = {
      cursor: "pointer",
    }
  }
  return item
}

export function applyDesign(item, design) {
  const { theme, light, dark } = item.cssVars
  item.config.tailwind.baseColor = design.baseColor
  item.config.iconLibrary = design.iconLibrary
  item.cssVars.light = variables(design, light)
  item.cssVars.dark = variables(design, dark, true)
  if (design.heading !== "custom" && design.heading !== "inherit") {
    item.css["@layer base"]["h1, h2, h3, h4, h5, h6"] = { "@apply font-heading": {} }
  }
  const selected = new Set(iconDependencies(design.iconLibrary))
  for (const key of ["sans", "heading", "mono"]) {
    const id = design[key]
    if (id === "custom") delete theme["--font-" + key]
    else theme["--font-" + key] = fontFamily(id, key === "mono")
    if (fontPackage(id)) selected.add(fontPackage(id))
  }
  for (const key of Object.keys(item.css))
    if (key.startsWith('@import "@fontsource')) delete item.css[key]
  for (const pkg of selected) if (pkg.startsWith("@fontsource")) item.css['@import "' + pkg + '"'] = {}
  item.dependencies = [
    ...item.dependencies.filter((d) => !d.startsWith("@fontsource") && d !== "lucide-react"),
    ...selected,
  ]
  return item
}
