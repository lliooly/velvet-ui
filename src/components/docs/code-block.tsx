"use client"

import * as React from "react"
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  CopyIcon,
  FileCode2Icon,
} from "lucide-react"

import { useSiteTranslations } from "@/data/site-i18n"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export interface CodeBlockProps {
  code: string
  language?: string
  filename?: string
  showLineNumbers?: boolean
  collapsible?: boolean
  defaultExpanded?: boolean
  highlightedHtml?: string
  className?: string
}

export function CodeBlock({
  code,
  language = "tsx",
  filename,
  showLineNumbers = false,
  collapsible = false,
  defaultExpanded = false,
  highlightedHtml,
  className,
}: CodeBlockProps) {
  const tChrome = useSiteTranslations("docsChrome")
  const [copied, setCopied] = React.useState(false)
  const [expanded, setExpanded] = React.useState(defaultExpanded)
  const [clientHighlight, setClientHighlight] = React.useState<{
    key: string
    html: string
  } | null>(null)

  const trimmed = code.trimEnd()
  const lines = React.useMemo(() => trimmed.split("\n"), [trimmed])
  const lineDigits = Math.max(2, String(lines.length).length)
  const highlightKey = `${language}\0${trimmed}`

  React.useEffect(() => {
    if (highlightedHtml) return
    let cancelled = false

    void import("@/lib/highlight-code-client").then(
      ({ getCachedClientHighlight, highlightCodeClient }) => {
        const cached = getCachedClientHighlight(trimmed, language)
        if (cached) {
          if (!cancelled) {
            setClientHighlight({ key: highlightKey, html: cached })
          }
          return
        }

        return highlightCodeClient(trimmed, language).then((html) => {
          if (!cancelled) {
            setClientHighlight({ key: highlightKey, html })
          }
        })
      }
    )

    return () => {
      cancelled = true
    }
  }, [highlightedHtml, highlightKey, trimmed, language])

  const activeHtml =
    highlightedHtml ??
    (clientHighlight?.key === highlightKey ? clientHighlight.html : undefined)

  const handleCopy = React.useCallback(async () => {
    try {
      await navigator.clipboard.writeText(trimmed)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard API unavailable
    }
  }, [trimmed])

  const isCollapsed = collapsible && !expanded && lines.length > 16

  return (
    <Card
      size="sm"
      className={cn(
        "gap-0 rounded-3xl bg-card/75 py-0 shadow-none",
        className
      )}
    >
      {/* Header bar */}
      <div className="flex items-center justify-between border-b border-border/70 bg-muted/35 px-4 py-2">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <FileCode2Icon className="size-3.5 shrink-0" />
          <span className="font-mono text-[11.5px] font-medium text-foreground/85">
            {filename ?? language}
          </span>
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

      {/* Code viewport using Velvet ScrollArea */}
      <div className="relative">
        <ScrollArea
          className={cn(
            "w-full",
            isCollapsed ? "h-68" : lines.length > 26 ? "h-[32rem]" : "h-auto"
          )}
        >
          {activeHtml ? (
            <div
              className="velvet-code"
              data-line-numbers={showLineNumbers ? "true" : undefined}
              style={
                showLineNumbers
                  ? ({
                      "--velvet-line-digits": lineDigits,
                    } as React.CSSProperties)
                  : undefined
              }
              dangerouslySetInnerHTML={{ __html: activeHtml }}
            />
          ) : (
            <pre
              dir="ltr"
              className="p-4 text-left font-mono text-[12.5px] leading-[1.65] whitespace-pre-wrap break-words text-foreground/90"
            >
              <code>
                {showLineNumbers
                  ? lines.map((line, i) => (
                      <div key={i} className="table-row">
                        <span className="table-cell pr-5 text-right font-mono text-[11px] tabular-nums text-muted-foreground/55 select-none">
                          {i + 1}
                        </span>
                        <span className="table-cell whitespace-pre-wrap break-words">
                          {line}
                        </span>
                      </div>
                    ))
                  : trimmed}
              </code>
            </pre>
          )}
          <ScrollBar orientation="horizontal" />
        </ScrollArea>

        {isCollapsed ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex h-24 items-end justify-center bg-gradient-to-t from-card via-card/85 to-transparent pb-3">
            <Button
              variant="outline"
              size="xs"
              onClick={() => setExpanded(true)}
              className="pointer-events-auto h-7 gap-1.5 px-3 text-xs shadow-xs"
            >
              <ChevronDownIcon className="size-3.5" />
              {tChrome("expandCode", { count: lines.length })}
            </Button>
          </div>
        ) : null}
      </div>

      {collapsible && expanded && lines.length > 16 ? (
        <div className="flex justify-center border-t border-border/70 bg-muted/25 py-1.5">
          <Button
            variant="ghost"
            size="xs"
            onClick={() => setExpanded(false)}
            className="gap-1 text-muted-foreground hover:text-foreground"
          >
            <ChevronUpIcon className="size-3.5" />
            {tChrome("collapseCode")}
          </Button>
        </div>
      ) : null}
    </Card>
  )
}
