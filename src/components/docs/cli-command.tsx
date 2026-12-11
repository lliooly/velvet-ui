"use client"

import * as React from "react"
import { CheckIcon, CopyIcon, TerminalIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

type PackageManager = "pnpm" | "npm" | "yarn" | "bun"

const PACKAGE_MANAGERS: PackageManager[] = ["pnpm", "npm", "yarn", "bun"]

export interface CliCommandProps {
  /** For `shadcn@latest add <target>` or `install` dependencies */
  mode?: "shadcn-add" | "install" | "custom"
  /** Target URL/name for shadcn-add, or package list for install */
  target?: string
  /** Custom commands map when mode === "custom" */
  commands?: Record<PackageManager, string>
  className?: string
}

function buildCommands(
  mode: CliCommandProps["mode"],
  target: string,
  custom?: Record<PackageManager, string>
): Record<PackageManager, string> {
  if (mode === "custom" && custom) return custom

  if (mode === "install") {
    return {
      pnpm: `pnpm add ${target}`,
      npm: `npm install ${target}`,
      yarn: `yarn add ${target}`,
      bun: `bun add ${target}`,
    }
  }

  return {
    pnpm: `pnpm dlx shadcn@latest add ${target}`,
    npm: `npx shadcn@latest add ${target}`,
    yarn: `yarn dlx shadcn@latest add ${target}`,
    bun: `bunx --bun shadcn@latest add ${target}`,
  }
}

export function CliCommand({
  mode = "shadcn-add",
  target = "",
  commands,
  className,
}: CliCommandProps) {
  const [pm, setPm] = React.useState<PackageManager>("pnpm")
  const [copied, setCopied] = React.useState(false)

  const map = React.useMemo(
    () => buildCommands(mode, target, commands),
    [mode, target, commands]
  )
  const activeCommand = map[pm]

  const handleCopy = React.useCallback(async () => {
    try {
      await navigator.clipboard.writeText(activeCommand)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard API unavailable
    }
  }, [activeCommand])

  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-border/80 bg-muted/35",
        className
      )}
    >
      {/* PM tabs header */}
      <div className="flex items-center justify-between gap-2 border-b border-border/80 bg-muted/50 px-3 py-2">
        <div className="flex items-center gap-2">
          <TerminalIcon className="size-3.5 text-muted-foreground" />
          <ToggleGroup
            value={[pm]}
            onValueChange={(values) => {
              if (values.length > 0) {
                setPm(values[0] as PackageManager)
              }
            }}
            variant="outline"
            size="sm"
            spacing={0}
            aria-label="Package manager"
          >
            {PACKAGE_MANAGERS.map((item) => (
              <ToggleGroupItem
                key={item}
                value={item}
                className="h-6 min-w-10 px-2 font-mono text-[11px]"
              >
                {item}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="ghost"
                size="xs"
                onClick={handleCopy}
                aria-label="Copy command"
                className="h-7 gap-1.5 text-muted-foreground hover:text-foreground"
              >
                {copied ? (
                  <>
                    <CheckIcon className="size-3.5 text-emerald-500" />
                    <span className="text-[11px] font-medium text-foreground">
                      Copied
                    </span>
                  </>
                ) : (
                  <>
                    <CopyIcon className="size-3.5" />
                    <span className="text-[11px]">Copy</span>
                  </>
                )}
              </Button>
            }
          />
          <TooltipContent side="top">
            {copied ? "Copied to clipboard" : "Copy command"}
          </TooltipContent>
        </Tooltip>
      </div>

      {/* Command line */}
      <div className="overflow-x-auto px-4 py-3">
        <code className="font-mono text-[12.5px] whitespace-nowrap text-foreground">
          {activeCommand}
        </code>
      </div>
    </div>
  )
}
