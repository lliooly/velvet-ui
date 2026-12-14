"use client"

import * as React from "react"
import { PlayIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Terminal,
  TerminalActions,
  TerminalClearButton,
  TerminalContent,
  TerminalCopyButton,
  TerminalHeader,
  TerminalStatus,
  TerminalTitle,
} from "@/components/ui/terminal"

const LOG_LINES = [
  "$ pnpm check",
  "> eslint",
  "✓ 0 errors, 0 warnings",
  "> next typegen && tsc --noEmit",
  "✓ Types generated successfully",
  "> node scripts/verify-demos.mjs",
  "Demo verification passed: 89 registered demos (zero drift).",
  "> shadcn registry validate ./registry.json",
  "✔ Registry is valid (85 items).",
  "> node scripts/verify-package.mjs",
  "Package verification passed: velvet-kit ready.",
]

export function TerminalDemo() {
  const [lines, setLines] = React.useState<string[]>(LOG_LINES)
  const [isStreaming, setIsStreaming] = React.useState(false)
  const [exitCode, setExitCode] = React.useState<number | undefined>(0)
  const timerRef = React.useRef<ReturnType<typeof setInterval> | null>(null)

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  const runStream = () => {
    if (timerRef.current) clearInterval(timerRef.current)
    setLines([LOG_LINES[0]])
    setIsStreaming(true)
    setExitCode(undefined)

    let idx = 1
    timerRef.current = setInterval(() => {
      if (idx >= LOG_LINES.length) {
        if (timerRef.current) clearInterval(timerRef.current)
        timerRef.current = null
        setIsStreaming(false)
        setExitCode(0)
        return
      }
      setLines(LOG_LINES.slice(0, idx + 1))
      idx += 1
    }, 240)
  }

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="flex justify-end">
        <Button
          variant="outline"
          size="xs"
          disabled={isStreaming}
          onClick={runStream}
        >
          <PlayIcon data-icon="inline-start" />
          {isStreaming ? "Streaming..." : "Run command"}
        </Button>
      </div>

      <Terminal
        command="pnpm check"
        output={lines.join("\n")}
        isStreaming={isStreaming}
        exitCode={exitCode}
        collapsible
        autoCollapse
        defaultOpen
        onClear={() => {
          if (timerRef.current) clearInterval(timerRef.current)
          setIsStreaming(false)
          setExitCode(undefined)
          setLines([])
        }}
      >
        <TerminalHeader>
          <TerminalTitle />
          <TerminalActions>
            <TerminalStatus />
            <TerminalCopyButton />
            <TerminalClearButton />
          </TerminalActions>
        </TerminalHeader>
        <TerminalContent maxHeight={210} />
      </Terminal>
    </div>
  )
}
