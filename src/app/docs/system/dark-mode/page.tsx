import type { Metadata } from "next"

import { readSystemLibSource, readSystemUiSource } from "@/data/docs-source"
import {
  DARK_MODE_CSS_SNIPPET,
  DARK_MODE_LAYOUT_SNIPPET,
  DARK_MODE_USAGE_SNIPPET,
} from "@/data/system-snippets"
import { highlightCliCommands, highlightCode } from "@/lib/highlight-code"
import { DarkModePageView } from "@/components/docs/system-pages-client"

export const metadata: Metadata = {
  title: "Dark Mode — Velvet UI",
  description:
    "Zero-flicker Light, Dark, and System appearance switching with radial View Transitions.",
}

export default function SystemDarkModePage() {
  const darkModeSource = readSystemUiSource("dark-mode")
  const transitionSource = readSystemLibSource("theme-transition.ts")
  return (
    <DarkModePageView
      darkModeSource={darkModeSource}
      transitionSource={transitionSource}
      highlightedCliCommands={highlightCliCommands(
        "shadcn-add",
        "https://velvet.shishishi.cc/r/dark-mode.json"
      )}
      highlightedInstallCommands={highlightCliCommands(
        "install",
        "next-themes lucide-react motion"
      )}
      highlightedCssSnippet={highlightCode(DARK_MODE_CSS_SNIPPET, "css")}
      highlightedLayoutSnippet={highlightCode(DARK_MODE_LAYOUT_SNIPPET, "tsx")}
      highlightedUsageSnippet={highlightCode(DARK_MODE_USAGE_SNIPPET, "tsx")}
      highlightedDarkModeSource={highlightCode(darkModeSource, "tsx")}
      highlightedTransitionSource={highlightCode(transitionSource, "ts")}
    />
  )
}
