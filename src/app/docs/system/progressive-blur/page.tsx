import type { Metadata } from "next"

import { readDemoSource, readSystemUiSource } from "@/data/docs-source"
import {
  PROGRESSIVE_BLUR_USAGE_CODE,
  SYSTEM_PACKAGE_IMPORTS,
} from "@/data/system-snippets"
import { VELVET_NPM_PACKAGE } from "@/lib/cli-commands"
import { highlightCliCommands, highlightCode } from "@/lib/highlight-code"
import { ProgressiveBlurPageView } from "@/components/docs/system-pages-client"

export const metadata: Metadata = {
  title: "Progressive Blur — Velvet UI",
  description:
    "Self-contained multi-layer stepped backdrop-filter edge blur primitive that fades seamlessly from any side.",
}

export default function SystemProgressiveBlurPage() {
  const previewCode = readDemoSource("progressive-blur-demo")
  const sourceCode = readSystemUiSource("progressive-blur")
  return (
    <ProgressiveBlurPageView
      previewCode={previewCode}
      sourceCode={sourceCode}
      highlightedPreviewCode={highlightCode(previewCode, "tsx")}
      highlightedSourceCode={highlightCode(sourceCode, "tsx")}
      highlightedUsageCode={highlightCode(PROGRESSIVE_BLUR_USAGE_CODE, "tsx")}
      highlightedPackageCommands={highlightCliCommands(
        "install",
        VELVET_NPM_PACKAGE
      )}
      highlightedPackageImport={highlightCode(
        SYSTEM_PACKAGE_IMPORTS["progressive-blur"],
        "tsx"
      )}
      highlightedCliCommands={highlightCliCommands(
        "velvet-add",
        "https://velvet.shishishi.cc/r/progressive-blur.json"
      )}
    />
  )
}
