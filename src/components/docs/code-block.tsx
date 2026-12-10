"use client"

import * as React from "react"
import { CheckIcon, ChevronDownIcon, CopyIcon, FileCode2Icon } from "lucide-react"

import { cn } from "@/lib/utils"

export interface CodeBlockProps {
  code: string
  language?: string
  filename?: string
  showLineNumbers?: boolean
  collapsible?: boolean
  defaultExpanded?: boolean
  className?: string
}

export function CodeBlock({
  code,
  language = "tsx",
  filename,
  showLineNumbers = false,
  collapsible = false,
  defaultExpanded = false,
  className,
}: CodeBlockProps) {
  const [copied, setCopied] = React.useState(false)
  const [expanded, setExpanded] = React.useState(defaultExpanded)

  const trimmed = code.trimEnd()
  const lines = React.useMemo(() => trimmed.split("\n"), [trimmed])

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
    <div
      className={cn(
        "group/code relative overflow-hidden rounded-xl border border-border bg-muted/35",
        className
      )}
    >
      {/* Header bar */}
      <div className="flex items-center justify-between border-b border-border/80 bg-muted/50 px-3.5 py-2">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <FileCode2Icon className="size-3.5 shrink-0" />
          <span className="font-mono text-[11px] font-medium text-foreground/85">
            {filename ?? language}
          </span>
          {filename && language ? (
            <span className="rounded bg-background/70 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
              {language}
            </span>
          ) : null}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy code"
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

      {/* Code viewport */}
      <div
        className={cn(
          "relative overflow-x-auto",
          isCollapsed ? "max-h-72 overflow-y-hidden" : "max-h-[34rem] overflow-y-auto"
        )}
      >
        <pre className="p-4 font-mono text-[12.5px] leading-relaxed text-foreground/90">
          <code>
            {showLineNumbers
              ? lines.map((line, i) => (
                  <div key={i} className="table-row">
                    <span className="table-cell pr-4 text-right text-[11px] text-muted-foreground/50 select-none">
                      {i + 1}
                    </span>
                    <span className="table-cell whitespace-pre">{line}</span>
                  </div>
                ))
              : trimmed}
          </code>
        </pre>

        {isCollapsed ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex h-24 items-end justify-center bg-gradient-to-t from-background via-background/85 to-transparent pb-3">
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-muted"
            >
              <ChevronDownIcon className="size-3.5" />
              Expand code ({lines.length} lines)
            </button>
          </div>
        ) : null}
      </div>

      {collapsible && expanded && lines.length > 16 ? (
        <div className="flex justify-center border-t border-border/80 bg-muted/30 py-1.5">
          <button
            type="button"
            onClick={() => setExpanded(false)}
            className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Collapse code
          </button>
        </div>
      ) : null}
    </div>
  )
}
