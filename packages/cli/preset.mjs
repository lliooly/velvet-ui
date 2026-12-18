import { registryItemSchema } from "shadcn/schema"
import { registry, fetchVelvet } from "./registry.mjs"

export const presetUrl = new URL("/presets/velvet.json", registry).href

// The engine appends base, rtl and pointer to preset URLs. Share the original
// response with its separate neutral palette lookup, without sharing mutations.
export function presetFetch(request) {
  let pending
  async function load() {
    const response = await fetchVelvet(presetUrl, request)
    if (!response.ok) throw new Error(`Cannot load Velvet preset (HTTP ${response.status}).`)
    const item = registryItemSchema.parse(await response.json())
    if (item.type !== "registry:base" || item.name !== "velvet" || !item.cssVars?.light || !item.cssVars.dark) {
      throw new Error("Invalid Velvet preset.")
    }
    return item
  }

  return async (input, options = {}) => {
    if (typeof input !== "string" || (options.method ?? "GET") !== "GET") return request(input, options)
    const path = input.split("?")[0]
    if (path === presetUrl) {
      const preset = structuredClone(await (pending ??= load()))
      const query = new URL(input).searchParams
      if (query.get("rtl") === "true") preset.config.rtl = true
      if (query.get("pointer") === "true") {
        preset.css["@layer base"]["button:not(:disabled), [role=button]:not(:disabled)"] = { cursor: "pointer" }
      }
      return Response.json(preset)
    }
    if (path === registry + "/styles/index.json") {
      const preset = await (pending ??= load())
      return Response.json([{ name: preset.config.style, label: preset.title }])
    }
    // Existing CSS-variable projects keep their own theme. Velvet supplies
    // the engine's base palette lookup even when their base color differs.
    if (path.startsWith(registry + "/colors/") && /^[-a-z]+\.json$/.test(path.slice((registry + "/colors/").length))) {
      const { cssVars: { light, dark } } = await (pending ??= load())
      const colors = { light, dark }
      // Tailwind v4 reads the token maps. The schema also requires v3 template fields.
      return Response.json({
        inlineColors: colors, cssVars: colors, cssVarsV4: colors,
        inlineColorsTemplate: "", cssVarsTemplate: "",
      })
    }
    // The scaffold engine adds a bare button when a template is selected.
    if ([registry + "/styles/base-luma/button.json", registry + "/styles/new-york/button.json"].includes(path)) return request(registry + "/button.json", options)
    return request(input, options)
  }
}
