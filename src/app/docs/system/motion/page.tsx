import type { Metadata } from "next"

import { readSystemLibSource } from "@/data/docs-source"
import { SYSTEM_PACKAGE_IMPORTS } from "@/data/system-snippets"
import { VELVET_NPM_PACKAGE } from "@/lib/cli-commands"
import { highlightCliCommands, highlightCode } from "@/lib/highlight-code"
import { MotionCorePageView } from "@/components/docs/system-pages-client"

export const metadata: Metadata = {
  title: "Motion — Velvet UI",
  description: "Shared spring presets, playback scaling, and tactile hooks.",
}

export default function SystemMotionPage() {
  const motionSource = readSystemLibSource("motion.tsx")
  return (
    <MotionCorePageView
      motionSource={motionSource}
      highlightedMotionSource={highlightCode(motionSource, "tsx")}
      highlightedPackageCommands={highlightCliCommands(
        "install",
        VELVET_NPM_PACKAGE
      )}
      highlightedPackageImport={highlightCode(
        SYSTEM_PACKAGE_IMPORTS.motion,
        "tsx"
      )}
      highlightedCliCommands={highlightCliCommands(
        "velvet-add",
        "https://velvet.shishishi.cc/r/motion.json"
      )}
      highlightedInstallCommands={highlightCliCommands("install", "motion")}
    />
  )
}
