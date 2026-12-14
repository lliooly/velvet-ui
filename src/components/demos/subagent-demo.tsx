"use client"

import * as React from "react"
import { FileCode2Icon, PlayIcon, TerminalIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Subagent,
  SubagentContent,
  SubagentTrigger,
  type SubagentStatus,
} from "@/components/ui/subagent"
import {
  ToolCall,
  ToolCallContent,
  ToolCallHeader,
  ToolCallOutput,
} from "@/components/ui/tool-call"

export function SubagentDemo() {
  const [status, setStatus] = React.useState<SubagentStatus>("completed")
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const replay = () => {
    if (timerRef.current) clearTimeout(timerRef.current)
    setStatus("running")
    timerRef.current = setTimeout(() => {
      setStatus("completed")
    }, 1800)
  }

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="flex justify-end">
        <Button
          variant="outline"
          size="xs"
          disabled={status === "running"}
          onClick={replay}
        >
          <PlayIcon data-icon="inline-start" />
          {status === "running" ? "Running..." : "Replay subagent"}
        </Button>
      </div>

      <Subagent
        role="Registry Auditor"
        model="flash"
        status={status}
        durationMs={status === "completed" ? 2400 : undefined}
        defaultOpen
      >
        <SubagentTrigger task="Verify 73 manifests & demo bindings" />
        <SubagentContent>
          <ToolCall name="Analyzed" status="success">
            <ToolCallHeader
              icon={<FileCode2Icon className="text-sky-500" />}
              summary="src/data/docs-nav.ts"
              meta="#L137-285"
            />
            <ToolCallContent>
              <ToolCallOutput
                label="Result"
                data="Confirmed 19 AI Elements slugs aligned across nav, i18n, and registry."
              />
            </ToolCallContent>
          </ToolCall>

          <ToolCall
            name="Ran"
            status={status === "running" ? "running" : "success"}
            durationMs={status === "completed" ? 820 : undefined}
          >
            <ToolCallHeader
              icon={<TerminalIcon />}
              summary="pnpm demos:check && pnpm registry:check"
            />
            <ToolCallContent>
              <ToolCallOutput
                label="Stdout"
                data="Zero drift detected across all registered demos and public/r outputs."
              />
            </ToolCallContent>
          </ToolCall>
        </SubagentContent>
      </Subagent>
    </div>
  )
}
