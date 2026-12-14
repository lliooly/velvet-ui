"use client"

import * as React from "react"
import { RefreshCwIcon, TerminalIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { AgentStatus, TextShimmer } from "@/components/ui/shimmer"

const STEPS = [
  "Ran git status --short && pnpm demos:check",
  "Analyzing spring presets in src/lib/motion.tsx...",
  "Checking registry schema drift across 73 items...",
  "Drafting response...",
]

export function ShimmerDemo() {
  const [stepIndex, setStepIndex] = React.useState(0)
  const [active, setActive] = React.useState(true)

  return (
    <div className="flex w-full max-w-lg flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <AgentStatus
          label={STEPS[stepIndex]}
          statusKey={stepIndex}
          shimmer={active}
          showSpinner={false}
          icon={<TerminalIcon className="text-muted-foreground" />}
        />
        <Button
          variant="ghost"
          size="xs"
          onClick={() => setStepIndex((prev) => (prev + 1) % STEPS.length)}
        >
          <RefreshCwIcon data-icon="inline-start" />
          Next
        </Button>
      </div>

      <div className="flex items-center justify-between gap-3">
        <TextShimmer active={active} className="text-sm font-medium">
          Thinking through component layout...
        </TextShimmer>
        <Button
          variant="ghost"
          size="xs"
          onClick={() => setActive((prev) => !prev)}
        >
          {active ? "Pause" : "Resume"}
        </Button>
      </div>
    </div>
  )
}
