import type { Metadata } from "next"

import { readSystemLibSource, readSystemUiSource } from "@/data/docs-source"
import { COLOR_MODE_ANTI_FOUC_SNIPPET } from "@/data/system-snippets"
import { highlightCliCommands, highlightCode } from "@/lib/highlight-code"
import { ColorModePageView } from "@/components/docs/system-pages-client"

export const metadata: Metadata = {
  title: "Theme — Velvet UI",
  description: "OKLCH accent tokens with radial switching and CSS export.",
}

export default function SystemColorModePage() {
  const colorModeLibSource = readSystemLibSource("color-mode.tsx")
  const colorModePickerSource = readSystemUiSource("color-mode-picker")
  return (
    <ColorModePageView
      colorModeLibSource={colorModeLibSource}
      colorModePickerSource={colorModePickerSource}
      highlightedCliCommands={highlightCliCommands(
        "shadcn-add",
        "https://velvet.shishishi.cc/r/color-mode-picker.json"
      )}
      highlightedInstallCommands={highlightCliCommands(
        "install",
        "lucide-react motion"
      )}
      highlightedPickerSource={highlightCode(colorModePickerSource, "tsx")}
      highlightedAntiFoucSnippet={highlightCode(
        COLOR_MODE_ANTI_FOUC_SNIPPET,
        "tsx"
      )}
      highlightedLibSource={highlightCode(colorModeLibSource, "tsx")}
    />
  )
}
