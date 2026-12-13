"use client"

import * as React from "react"
import { CheckIcon, CopyIcon, TerminalIcon } from "lucide-react"

import { useSiteTranslations } from "@/data/site-i18n"
import {
  buildCliCommands,
  PACKAGE_MANAGERS,
  type CliCommandMode,
  type PackageManager,
} from "@/lib/cli-commands"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export interface CliCommandProps {
  mode?: CliCommandMode
  target?: string
  commands?: Record<PackageManager, string>
  highlightedCommands?: Partial<Record<PackageManager, string>>
  className?: string
}

/**
 * Fallback shell tokenizer matching Shiki's `github-light-default` / `github-dark`
 * bash palette when `highlightedCommands` is not pre-rendered on the server.
 */
function renderFallbackShellTokens(command: string) {
  const parts = command.split(/(\s+)/)
  let seenCommand = false

  return parts.map((part, index) => {
    if (!part) return null
    if (/^\s+$/.test(part)) {
      return <React.Fragment key={index}>{part}</React.Fragment>
    }

    let style: React.CSSProperties
    if (!seenCommand) {
      seenCommand = true
      style = {
        "--shiki-light": "#953800",
        "--shiki-dark": "#B392F0",
      } as React.CSSProperties
    } else if (part.startsWith("-")) {
      style = {
        "--shiki-light": "#0550AE",
        "--shiki-dark": "#79B8FF",
      } as React.CSSProperties
    } else {
      style = {
        "--shiki-light": "#0A3069",
        "--shiki-dark": "#9ECBFF",
      } as React.CSSProperties
    }

    return (
      <span key={index} style={style}>
        {part}
      </span>
    )
  })
}

export function CliCommand({
  mode = "shadcn-add",
  target = "",
  commands,
  highlightedCommands,
  className,
}: CliCommandProps) {
  const tChrome = useSiteTranslations("docsChrome")
  const [pm, setPm] = React.useState<PackageManager>("pnpm")
  const [copied, setCopied] = React.useState(false)

  const map = React.useMemo(
    () => buildCliCommands(mode, target, commands),
    [mode, target, commands]
  )
  const activeCommand = map[pm]
  const activeHighlighted = highlightedCommands?.[pm]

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
    <Card
      size="sm"
      className={cn("gap-0 rounded-3xl bg-card/75 py-0 shadow-none", className)}
    >
      {/* PM tabs header using Velvet Tabs */}
      <div className="flex items-center justify-between gap-2 border-b border-border/70 bg-muted/35 px-3.5 py-2">
        <div className="flex items-center gap-2.5">
          <TerminalIcon className="size-3.5 text-muted-foreground" />
          <Tabs
            value={pm}
            onValueChange={(value) => setPm(value as PackageManager)}
          >
            <TabsList className="h-7 p-0.5">
              {PACKAGE_MANAGERS.map((item) => (
                <TabsTrigger
                  key={item}
                  value={item}
                  className="px-2.5 py-0 font-mono text-[11px]"
                >
                  {item}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="ghost"
                size="xs"
                onClick={handleCopy}
                aria-label={tChrome("copyCode")}
                className="h-7 gap-1.5 text-muted-foreground hover:text-foreground"
              >
                {copied ? (
                  <>
                    <CheckIcon className="size-3.5 text-emerald-500" />
                    <span className="text-[11px] font-medium text-foreground">
                      {tChrome("copied")}
                    </span>
                  </>
                ) : (
                  <>
                    <CopyIcon className="size-3.5" />
                    <span className="text-[11px]">{tChrome("copyCode")}</span>
                  </>
                )}
              </Button>
            }
          />
          <TooltipContent side="top">
            {copied ? tChrome("copied") : tChrome("copyCode")}
          </TooltipContent>
        </Tooltip>
      </div>

      {/* Command line */}
      <ScrollArea className="w-full">
        <div className="px-4 py-3">
          {activeHighlighted ? (
            <div
              className="velvet-code"
              data-inline="true"
              dangerouslySetInnerHTML={{ __html: activeHighlighted }}
            />
          ) : (
            <div className="velvet-code" data-inline="true">
              <pre className="shiki">
                <code>
                  <span className="line">
                    {renderFallbackShellTokens(activeCommand)}
                  </span>
                </code>
              </pre>
            </div>
          )}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </Card>
  )
}
