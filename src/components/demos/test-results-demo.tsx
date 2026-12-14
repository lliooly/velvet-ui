"use client"

import * as React from "react"
import { PlayIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  TestCase,
  TestResults,
  TestResultsContent,
  TestResultsHeader,
  TestSuite,
} from "@/components/ui/test-results"

export function TestResultsDemo() {
  const [fixed, setFixed] = React.useState(false)
  const [running, setRunning] = React.useState(false)
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const rerun = () => {
    if (timerRef.current) clearTimeout(timerRef.current)
    setRunning(true)
    timerRef.current = setTimeout(() => {
      setRunning(false)
      setFixed((prev) => !prev)
    }, 900)
  }

  const summary = fixed
    ? { passed: 6, failed: 0, skipped: 1, durationMs: 420 }
    : { passed: 5, failed: 1, skipped: 1, durationMs: 485 }

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="flex justify-end">
        <Button
          variant="outline"
          size="xs"
          disabled={running}
          onClick={rerun}
        >
          <PlayIcon data-icon="inline-start" />
          {running
            ? "Running..."
            : fixed
              ? "Simulate failure"
              : "Re-run after fix"}
        </Button>
      </div>

      <TestResults summary={summary} isRunning={running}>
        <TestResultsHeader />
        <TestResultsContent>
          <TestSuite name="src/lib/motion.test.ts" status="passed" defaultOpen>
            <TestCase
              name="scales bouncy spring stiffness by timeScale^2"
              status="passed"
              durationMs={12}
            />
            <TestCase
              name="disables motion when reducedMotion is always"
              status="passed"
              durationMs={8}
            />
          </TestSuite>

          <TestSuite
            name="src/components/ui/prompt-input.test.tsx"
            status={running ? "running" : fixed ? "passed" : "failed"}
            defaultOpen
          >
            <TestCase
              name="submits on Enter while ignoring IME composition"
              status="passed"
              durationMs={24}
            />
            <TestCase
              name="falls back to native caret during text selection"
              status={running ? "running" : fixed ? "passed" : "failed"}
              durationMs={31}
              errorMessage={
                !running && !fixed
                  ? "Expected caret-transparent class to be removed when selectionStart !== selectionEnd"
                  : undefined
              }
            />
            <TestCase
              name="handles drag-and-drop multiple attachments"
              status="skipped"
            />
          </TestSuite>
        </TestResultsContent>
      </TestResults>
    </div>
  )
}
