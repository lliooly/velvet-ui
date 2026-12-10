"use client"

import * as React from "react"
import { CheckIcon, CopyIcon, TerminalIcon } from "lucide-react"
import { motion } from "motion/react"

import { velvetSprings } from "@/lib/motion"
import { cn } from "@/lib/utils"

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
  const tabId = React.useId()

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
        "overflow-hidden rounded-xl border border-border bg-muted/35",
        className
      )}
    >
      {/* PM tabs header */}
      <div className="flex items-center justify-between border-b border-border/80 bg-muted/50 px-3 py-1.5">
        <div className="flex items-center gap-1">
          <TerminalIcon className="mr-1.5 size-3.5 text-muted-foreground" />
          {PACKAGE_MANAGERS.map((item) => {
            const active = pm === item
            return (
              <button
                key={item}
                type="button"
                onClick={() => setPm(item)}
                className={cn(
                  "relative rounded-md px-2 py-1 font-mono text-[11px] font-medium transition-colors",
                  active
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {active ? (
                  <motion.span
                    layoutId={`pm-tab-${tabId}`}
                    transition={velvetSprings.snappy}
                    className="absolute inset-0 rounded-md bg-background shadow-2xs ring-1 ring-border/70"
                  />
                ) : null}
                <span className="relative z-10">{item}</span>
              </button>
            )
          })}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy command"
          className="inline-flex h-7 items-center gap-1.5 rounded-md border border-transparent px-2 text-xs text-muted-foreground transition-colors hover:border-border hover:bg-background hover:text-foreground"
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
        </button>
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
