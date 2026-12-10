"use client"

import * as React from "react"
import Link from "next/link"
import { motion } from "motion/react"

import { velvetSprings } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { CliCommand } from "@/components/docs/cli-command"
import { CodeBlock } from "@/components/docs/code-block"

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
  const tabId = React.useId()

  return (
    <div className="flex flex-col gap-4">
      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-border">
        {(
          [
            { id: "cli", label: "CLI" },
            { id: "manual", label: "Manual" },
          ] as const
        ).map((item) => {
          const active = tab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "relative px-3.5 py-2 text-sm font-medium transition-colors",
                active
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {item.label}
              {active ? (
                <motion.span
                  layoutId={`install-tab-${tabId}`}
                  transition={velvetSprings.snappy}
                  className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-foreground"
                />
              ) : null}
            </button>
          )
        })}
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
