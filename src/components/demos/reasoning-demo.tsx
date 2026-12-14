"use client"

import * as React from "react"
import { PlayIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Reasoning,
  ReasoningContent,
  ReasoningTrigger,
} from "@/components/ui/reasoning"

const FULL_THOUGHT = [
  "Inspecting spring presets in src/lib/motion.tsx so the reasoning panel shares Velvet's calibrated bouncy rebound without inventing one-off timing curves.",
  "Measuring the inner content box via ResizeObserver at full layout width ensures that when lines wrap mid-expansion or during token streaming, the height spring smoothly retargets without clipping or visual jumps.",
  "Applying useLiquidInteraction to the trigger pill brings the same pointer-following frosted sheen and subtle magnetic drag used on ghost buttons.",
  "All checks aligned — ready to stream the final response onto the canvas.",
].join("\n\n")

const THOUGHT_TOKENS = FULL_THOUGHT.split(/(\s+)/)

export function ReasoningDemo() {
  const [isStreaming, setIsStreaming] = React.useState(false)
  const [text, setText] = React.useState(FULL_THOUGHT)
  const timerRef = React.useRef<ReturnType<typeof setInterval> | null>(null)

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  const replay = () => {
    if (timerRef.current) clearInterval(timerRef.current)
    let cursor = 0
    setText("")
    setIsStreaming(true)

    timerRef.current = setInterval(() => {
      cursor += 2
      if (cursor >= THOUGHT_TOKENS.length) {
        if (timerRef.current) clearInterval(timerRef.current)
        timerRef.current = null
        setText(FULL_THOUGHT)
        setIsStreaming(false)
        return
      }
      setText(THOUGHT_TOKENS.slice(0, cursor).join(""))
    }, 34)
  }

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="flex justify-end">
        <Button
          variant="outline"
          size="xs"
          disabled={isStreaming}
          onClick={replay}
        >
          <PlayIcon data-icon="inline-start" />
          {isStreaming ? "Streaming..." : "Stream reasoning"}
        </Button>
      </div>

      <Reasoning
        isStreaming={isStreaming}
        defaultOpen
        autoCollapse
        duration={isStreaming ? undefined : 3}
      >
        <ReasoningTrigger />
        <ReasoningContent>{text}</ReasoningContent>
      </Reasoning>
    </div>
  )
}
