import type { Metadata } from "next"

import {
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
    "Install Velvet UI via the velvet-kit npm package, Velvet CLI, or manual copy.",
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

  const highlightedInitCli = highlightCliCommands("velvet-init", "")
  const highlightedProvider = highlightCode(
    INSTALLATION_PROVIDER_SNIPPET,
    "tsx"
  )
  const highlightedCoreCli = highlightCliCommands(
    "velvet-add",
    "motion dark-mode color-mode"
  )
  const highlightedButtonCli = highlightCliCommands(
    "velvet-add",
    "button dialog"
  )

  return (
    <InstallationPageClient
      highlightedPackageCli={highlightedPackageCli}
      highlightedPackageStyles={highlightedPackageStyles}
      highlightedPackageProvider={highlightedPackageProvider}
      highlightedPackageUsage={highlightedPackageUsage}
      highlightedInitCli={highlightedInitCli}
      highlightedProvider={highlightedProvider}
      highlightedCoreCli={highlightedCoreCli}
      highlightedButtonCli={highlightedButtonCli}
    />
  )
}
