import type { Metadata } from "next"
import { version as cliVersion } from "../../../../../package.json"

import { CLI_AUTOMATION_SNIPPET } from "@/data/system-snippets"
import { highlightCliCommands, highlightCode } from "@/lib/highlight-code"
import { CliPageView } from "@/components/docs/system-pages-client"

export const metadata: Metadata = {
  title: "Velvet CLI — Velvet UI",
  description:
    "Install, browse, inspect, diff, and safely update Velvet UI components as editable source files with zero registry configuration.",
}

export default function SystemCliPage() {
  return (
    <CliPageView
      cliVersion={cliVersion}
      highlightedLauncherCommands={highlightCliCommands("custom", "", {
        pnpm: "pnpm dlx velvet-cli@latest",
        npm: "npx velvet-cli@latest",
        yarn: "yarn dlx velvet-cli@latest",
        bun: "bunx velvet-cli@latest",
      })}
      highlightedInitCommands={highlightCliCommands("custom", "", {
        pnpm: "pnpm dlx velvet-cli@latest init button dialog",
        npm: "npx velvet-cli@latest init button dialog",
        yarn: "yarn dlx velvet-cli@latest init button dialog",
        bun: "bunx velvet-cli@latest init button dialog",
      })}
      highlightedAddCommands={highlightCliCommands(
        "velvet-add",
        "stack-trace code-block"
      )}
      highlightedDiffCommands={highlightCliCommands("custom", "", {
        pnpm: "pnpm dlx velvet-cli@latest add button --diff",
        npm: "npx velvet-cli@latest add button --diff",
        yarn: "yarn dlx velvet-cli@latest add button --diff",
        bun: "bunx velvet-cli@latest add button --diff",
      })}
      highlightedAutomationSnippet={highlightCode(
        CLI_AUTOMATION_SNIPPET,
        "bash"
      )}
    />
  )
}
