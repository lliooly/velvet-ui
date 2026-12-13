import type { Metadata } from "next"

import {
  INSTALLATION_COMPONENTS_JSON_SNIPPET,
  INSTALLATION_PROVIDER_SNIPPET,
} from "@/data/system-snippets"
import { highlightCliCommands, highlightCode } from "@/lib/highlight-code"
import { InstallationPageClient } from "@/components/docs/installation-page-client"

export const metadata: Metadata = {
  title: "Installation — Velvet UI",
  description:
    "Configure your project and add Velvet UI components via the shadcn CLI or manual copy.",
}

export default function InstallationPage() {
  const highlightedComponentsJson = highlightCode(
    INSTALLATION_COMPONENTS_JSON_SNIPPET,
    "json"
  )
  const highlightedProvider = highlightCode(
    INSTALLATION_PROVIDER_SNIPPET,
    "tsx"
  )
  const highlightedMotionCli = highlightCliCommands(
    "shadcn-add",
    "https://velvet.shishishi.cc/r/motion.json"
  )
  const highlightedButtonCli = highlightCliCommands(
    "shadcn-add",
    "https://velvet.shishishi.cc/r/button.json"
  )

  return (
    <InstallationPageClient
      highlightedComponentsJson={highlightedComponentsJson}
      highlightedProvider={highlightedProvider}
      highlightedMotionCli={highlightedMotionCli}
      highlightedButtonCli={highlightedButtonCli}
    />
  )
}
