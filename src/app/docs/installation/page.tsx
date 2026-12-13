import type { Metadata } from "next"

import {
  INSTALLATION_COMPONENTS_JSON_SNIPPET,
  INSTALLATION_PACKAGE_PROVIDER_SNIPPET,
  INSTALLATION_PACKAGE_STYLES_SNIPPET,
  INSTALLATION_PACKAGE_USAGE_SNIPPET,
  INSTALLATION_PROVIDER_SNIPPET,
} from "@/data/system-snippets"
import { VELVET_NPM_PACKAGE } from "@/lib/cli-commands"
import { highlightCliCommands, highlightCode } from "@/lib/highlight-code"
import { InstallationPageClient } from "@/components/docs/installation-page-client"

export const metadata: Metadata = {
  title: "Installation — Velvet UI",
  description:
    "Install Velvet UI via the velvet-kit npm package, shadcn CLI registry, or manual copy.",
}

export default function InstallationPage() {
  const highlightedPackageCli = highlightCliCommands(
    "install",
    VELVET_NPM_PACKAGE
  )
  const highlightedPackageStyles = highlightCode(
    INSTALLATION_PACKAGE_STYLES_SNIPPET,
    "css"
  )
  const highlightedPackageProvider = highlightCode(
    INSTALLATION_PACKAGE_PROVIDER_SNIPPET,
    "tsx"
  )
  const highlightedPackageUsage = highlightCode(
    INSTALLATION_PACKAGE_USAGE_SNIPPET,
    "tsx"
  )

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
      highlightedPackageCli={highlightedPackageCli}
      highlightedPackageStyles={highlightedPackageStyles}
      highlightedPackageProvider={highlightedPackageProvider}
      highlightedPackageUsage={highlightedPackageUsage}
      highlightedComponentsJson={highlightedComponentsJson}
      highlightedProvider={highlightedProvider}
      highlightedMotionCli={highlightedMotionCli}
      highlightedButtonCli={highlightedButtonCli}
    />
  )
}
