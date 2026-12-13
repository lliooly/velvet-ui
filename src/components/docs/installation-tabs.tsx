"use client"

import * as React from "react"
import Link from "next/link"
import { Code2Icon, TerminalIcon } from "lucide-react"

import { useSiteTranslations } from "@/data/site-i18n"
import { type PackageManager } from "@/lib/cli-commands"
import { CliCommand } from "@/components/docs/cli-command"
import { CodeBlock } from "@/components/docs/code-block"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export interface InstallationTabsProps {
  slug: string
  registryUrl: string
  dependencies: string[]
  sourceCode: string
  highlightedSourceCode?: string
  highlightedCliCommands?: Partial<Record<PackageManager, string>>
  highlightedInstallCommands?: Partial<Record<PackageManager, string>>
  sourceFilePath: string
  requiresMotionCore?: boolean
}

export function InstallationTabs({
  registryUrl,
  dependencies,
  sourceCode,
  highlightedSourceCode,
  highlightedCliCommands,
  highlightedInstallCommands,
  sourceFilePath,
  requiresMotionCore = true,
}: InstallationTabsProps) {
  const tChrome = useSiteTranslations("docsChrome")

  return (
    <Tabs defaultValue="cli" className="w-full gap-4">
      <TabsList className="h-9">
        <TabsTrigger value="cli" className="gap-1.5 px-3 text-xs">
          <TerminalIcon className="size-3.5" />
          {tChrome("cli")}
        </TabsTrigger>
        <TabsTrigger value="manual" className="gap-1.5 px-3 text-xs">
          <Code2Icon className="size-3.5" />
          {tChrome("manual")}
        </TabsTrigger>
      </TabsList>

      <TabsContent value="cli">
        <CliCommand
          mode="shadcn-add"
          target={registryUrl}
          highlightedCommands={highlightedCliCommands}
        />
      </TabsContent>

      <TabsContent value="manual">
        <div className="flex flex-col gap-6 border-l border-border pl-5">
          {dependencies.length > 0 ? (
            <div className="relative flex flex-col gap-2.5">
              <span className="absolute -left-[29px] flex size-5 items-center justify-center rounded-full border border-border bg-background font-mono text-[11px] font-medium text-foreground">
                1
              </span>
              <h4 className="text-sm font-medium text-foreground">
                {tChrome("installDependencies")}
              </h4>
              <CliCommand
                mode="install"
                target={dependencies.join(" ")}
                highlightedCommands={highlightedInstallCommands}
              />
            </div>
          ) : null}

          {requiresMotionCore ? (
            <div className="relative flex flex-col gap-2">
              <span className="absolute -left-[29px] flex size-5 items-center justify-center rounded-full border border-border bg-background font-mono text-[11px] font-medium text-foreground">
                {dependencies.length > 0 ? 2 : 1}
              </span>
              <h4 className="text-sm font-medium text-foreground">
                <Link
                  href="/docs/system/motion"
                  className="underline underline-offset-4 hover:text-primary"
                >
                  src/lib/motion.tsx
                </Link>
              </h4>
            </div>
          ) : null}

          <div className="relative flex flex-col gap-2.5">
            <span className="absolute -left-[29px] flex size-5 items-center justify-center rounded-full border border-border bg-background font-mono text-[11px] font-medium text-foreground">
              {(dependencies.length > 0 ? 1 : 0) +
                (requiresMotionCore ? 1 : 0) +
                1}
            </span>
            <h4 className="text-sm font-medium text-foreground">
              {tChrome("copySource")}
            </h4>
            <CodeBlock
              code={sourceCode}
              highlightedHtml={highlightedSourceCode}
              language="tsx"
              filename={sourceFilePath}
              showLineNumbers
              collapsible
            />
          </div>
        </div>
      </TabsContent>
    </Tabs>
  )
}
