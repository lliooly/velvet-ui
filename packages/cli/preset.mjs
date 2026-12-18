import { registryItemSchema } from "shadcn/schema"
import { registry, fetchVelvet } from "./registry.mjs"

export const presetUrl = new URL("/presets/velvet.json", registry).href

export async function loadPreset({ rtl, pointer }) {
  const response = await fetchVelvet(presetUrl)
  if (!response.ok) throw new Error(`Cannot load Velvet preset (HTTP ${response.status}).`)
  const item = registryItemSchema.parse(await response.json())
  if (item.type !== "registry:base" || item.name !== "velvet" || !item.cssVars?.light || !item.cssVars.dark || !item.config) {
    throw new Error("Invalid Velvet preset.")
  }
  if (rtl !== undefined) item.config.rtl = rtl
  if (pointer) {
    item.css["@layer base"]["button:not(:disabled), [role=button]:not(:disabled)"] = { cursor: "pointer" }
  }
  return item
}
