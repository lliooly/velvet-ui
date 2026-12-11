"use client"

import * as React from "react"
import Link from "next/link"
import { Code2Icon, TerminalIcon } from "lucide-react"

import { CliCommand } from "@/components/docs/cli-command"
import { CodeBlock } from "@/components/docs/code-block"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

export interface InstallationTabsProps {
  slug: string
  registryUrl: string
  dependencies: string[]
  sourceCode: string
  sourceFilePath: string
  requiresMotionCore?: boolean
}

export function InstallationTabs({
  slug,
  registryUrl,
  dependencies,
  sourceCode,
  sourceFilePath,
  requiresMotionCore = true,
}: InstallationTabsProps) {
  const [tab, setTab] = React.useState<"cli" | "manual">("cli")

  return (
    <div className="flex flex-col gap-4">
      {/* CLI / Manual Switcher using Velvet ToggleGroup */}
      <div>
        <ToggleGroup
          value={[tab]}
          onValueChange={(values) => {
            if (values.length > 0) {
              setTab(values[0] as "cli" | "manual")
            }
          }}
          variant="outline"
          size="sm"
          spacing={0}
          aria-label="Installation method"
        >
          <ToggleGroupItem value="cli" className="h-8 gap-1.5 px-3 text-xs">
            <TerminalIcon className="size-3.5" />
            CLI
          </ToggleGroupItem>
          <ToggleGroupItem value="manual" className="h-8 gap-1.5 px-3 text-xs">
            <Code2Icon className="size-3.5" />
            Manual
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      {tab === "cli" ? (
        <div className="flex flex-col gap-3">
          <CliCommand mode="shadcn-add" target={registryUrl} />
          <p className="text-xs leading-relaxed text-muted-foreground">
            Or configure the{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">
              @velvet
            </code>{" "}
            registry in{" "}
            <Link
              href="/docs/installation"
              className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
            >
              components.json
            </Link>{" "}
            and run{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">
              npx shadcn@latest add @velvet/{slug}
            </code>
            .
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-6 border-l border-border pl-5">
          {/* Step 1: Dependencies */}
          <div className="relative flex flex-col gap-2.5">
            <span className="absolute -left-[29px] flex size-5 items-center justify-center rounded-full border border-border bg-background font-mono text-[11px] font-medium text-foreground">
              1
            </span>
            <h4 className="text-sm font-medium text-foreground">
              Install dependencies
            </h4>
            <CliCommand mode="install" target={dependencies.join(" ")} />
          </div>

          {/* Step 2: Motion Core */}
          {requiresMotionCore ? (
            <div className="relative flex flex-col gap-2.5">
              <span className="absolute -left-[29px] flex size-5 items-center justify-center rounded-full border border-border bg-background font-mono text-[11px] font-medium text-foreground">
                2
              </span>
              <h4 className="text-sm font-medium text-foreground">
                Add Velvet Motion Core
              </h4>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Make sure{" "}
                <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">
                  src/lib/motion.tsx
                </code>{" "}
                is in your project. See{" "}
                <Link
                  href="/docs/motion"
                  className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
                >
                  Motion Core
                </Link>{" "}
                for full source and provider setup.
              </p>
            </div>
          ) : null}

          {/* Step 3: Copy source */}
          <div className="relative flex flex-col gap-2.5">
            <span className="absolute -left-[29px] flex size-5 items-center justify-center rounded-full border border-border bg-background font-mono text-[11px] font-medium text-foreground">
              {requiresMotionCore ? 3 : 2}
            </span>
            <h4 className="text-sm font-medium text-foreground">
              Copy and paste the component code
            </h4>
            <CodeBlock
              code={sourceCode}
              language="tsx"
              filename={sourceFilePath}
              showLineNumbers
              collapsible
            />
          </div>
        </div>
      )}
    </div>
  )
}
