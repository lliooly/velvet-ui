import type { Metadata } from "next"

import { readSystemLibSource, readSystemUiSource } from "@/data/docs-source"
import {
  LOCALIZATION_CATALOG_SNIPPET,
  LOCALIZATION_MOUNT_SNIPPET,
  LOCALIZATION_SSR_SNIPPET,
  SYSTEM_PACKAGE_IMPORTS,
} from "@/data/system-snippets"
import { VELVET_NPM_PACKAGE } from "@/lib/cli-commands"
import { highlightCliCommands, highlightCode } from "@/lib/highlight-code"
import { LocalizationPageView } from "@/components/docs/system-pages-client"

export const metadata: Metadata = {
  title: "i18n — Velvet UI",
  description:
    "Zero-dependency String Catalog i18n with Intl plurals, rich slots, formatters, and RTL.",
}

export default function SystemLocalizationPage() {
  const i18nSource = readSystemLibSource("i18n.tsx")
  const switcherSource = readSystemUiSource("locale-switcher")
  return (
    <LocalizationPageView
      i18nSource={i18nSource}
      switcherSource={switcherSource}
      highlightedPackageCommands={highlightCliCommands(
        "install",
        VELVET_NPM_PACKAGE
      )}
      highlightedPackageImport={highlightCode(
        SYSTEM_PACKAGE_IMPORTS.i18n,
        "tsx"
      )}
      highlightedCliCommands={highlightCliCommands(
        "velvet-add",
        "https://velvet.shishishi.cc/r/i18n.json"
      )}
      highlightedCatalogSnippet={highlightCode(
        LOCALIZATION_CATALOG_SNIPPET,
        "tsx"
      )}
      highlightedMountSnippet={highlightCode(LOCALIZATION_MOUNT_SNIPPET, "tsx")}
      highlightedSsrSnippet={highlightCode(LOCALIZATION_SSR_SNIPPET, "tsx")}
      highlightedI18nSource={highlightCode(i18nSource, "tsx")}
      highlightedSwitcherSource={highlightCode(switcherSource, "tsx")}
    />
  )
}
