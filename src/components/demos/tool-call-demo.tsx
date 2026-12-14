"use client"

import * as React from "react"
import {
  FileCode2Icon,
  FileJsonIcon,
  FolderGit2Icon,
  RotateCcwIcon,
  TerminalIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Confirmation,
  ConfirmationAction,
  ConfirmationActions,
  ConfirmationCommand,
  ConfirmationDescription,
  ConfirmationHeader,
  ConfirmationStatus,
  ConfirmationTitle,
  type ConfirmationState,
} from "@/components/ui/confirmation"
import {
  FileTree,
  FileTreeFile,
  FileTreeFolder,
} from "@/components/ui/file-tree"
import {
  Terminal,
  TerminalActions,
  TerminalContent,
  TerminalCopyButton,
  TerminalHeader,
  TerminalStatus,
  TerminalTitle,
} from "@/components/ui/terminal"
import {
  ToolCall,
  ToolCallContent,
  ToolCallHeader,
  ToolChain,
  ToolChainContent,
  ToolChainStep,
  ToolChainTrigger,
  type ToolCallStatus,
} from "@/components/ui/tool-call"

const DEPLOY_LOG_LINES = [
  "$ vercel deploy --preview",
  "Building Next.js production bundle...",
  "Validating 85 registry manifests & zero drift...",
  "Preview live: https://preview.velvet.shishishi.cc",
]

export function ToolCallDemo() {
  const [confirmState, setConfirmState] =
    React.useState<ConfirmationState>("pending")
  const [deployStatus, setDeployStatus] =
    React.useState<ToolCallStatus>("awaiting-approval")
  const [resetCount, setResetCount] = React.useState(0)
  const [streamedLog, setStreamedLog] = React.useState("")
  const timerRef = React.useRef<ReturnType<typeof setInterval> | null>(null)

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  const reset = () => {
    if (timerRef.current) clearInterval(timerRef.current)
    timerRef.current = null
    setConfirmState("pending")
    setDeployStatus("awaiting-approval")
    setStreamedLog("")
    setResetCount((c) => c + 1)
  }

  const handleApprove = (always = false) => {
    if (timerRef.current) clearInterval(timerRef.current)
    setConfirmState(always ? "approved-always" : "approved")
    setDeployStatus("running")
    setStreamedLog(DEPLOY_LOG_LINES[0])

    let step = 1
    timerRef.current = setInterval(() => {
      if (step >= DEPLOY_LOG_LINES.length) {
        if (timerRef.current) clearInterval(timerRef.current)
        timerRef.current = null
        setDeployStatus("success")
        return
      }
      setStreamedLog(DEPLOY_LOG_LINES.slice(0, step + 1).join("\n"))
      step += 1
    }, 460)
  }

  const handleDeny = () => {
    setConfirmState("denied")
    setDeployStatus("denied")
  }

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      {deployStatus !== "awaiting-approval" ? (
        <div className="flex justify-end">
          <Button variant="ghost" size="xs" onClick={reset}>
            <RotateCcwIcon data-icon="inline-start" />
            Reset approval
          </Button>
        </div>
      ) : null}

      <ToolChain defaultOpen>
        <ToolChainTrigger isRunning={deployStatus === "running"}>
          {deployStatus === "running"
            ? "Edited files, running preview deploy..."
            : "Edited 2 files, ran 2 commands"}
        </ToolChainTrigger>
        <ToolChainContent>
          <ToolChainStep status="success">
            <ToolCall name="Edited" status="success">
              <ToolCallHeader
                icon={<FolderGit2Icon className="text-sky-500" />}
                summary="src/components/ui"
                meta={
                  <span className="inline-flex gap-1">
                    <span className="text-emerald-600 dark:text-emerald-400">
                      +194
                    </span>
                    <span className="text-destructive">-21</span>
                  </span>
                }
              />
              <ToolCallContent>
                <FileTree defaultExpanded={["src/components/ui"]}>
                  <FileTreeFolder path="src/components/ui" name="components/ui">
                    <FileTreeFile
                      path="src/components/ui/model-selector.tsx"
                      name="model-selector.tsx"
                      icon={<FileCode2Icon className="text-sky-500" />}
                      status="modified"
                      additions={182}
                      deletions={17}
                    />
                    <FileTreeFile
                      path="src/components/ui/registry.json"
                      name="registry.json"
                      icon={<FileJsonIcon className="text-amber-500" />}
                      status="modified"
                      additions={12}
                      deletions={4}
                    />
                  </FileTreeFolder>
                </FileTree>
              </ToolCallContent>
            </ToolCall>
          </ToolChainStep>

          <ToolChainStep status={deployStatus}>
            <ToolCall
              key={resetCount}
              name="Ran"
              status={deployStatus}
              defaultOpen={false}
              autoCollapse
              durationMs={deployStatus === "success" ? 1140 : undefined}
            >
              <ToolCallHeader
                icon={<TerminalIcon />}
                summary="vercel deploy --preview"
              />
              <ToolCallContent>
                {streamedLog ? (
                  <Terminal
                    command="vercel deploy --preview"
                    output={streamedLog}
                    isStreaming={deployStatus === "running"}
                    exitCode={deployStatus === "success" ? 0 : undefined}
                    collapsible={false}
                  >
                    <TerminalHeader>
                      <TerminalTitle />
                      <TerminalActions>
                        <TerminalStatus />
                        <TerminalCopyButton />
                      </TerminalActions>
                    </TerminalHeader>
                    <TerminalContent maxHeight={160} />
                  </Terminal>
                ) : null}
              </ToolCallContent>

              {confirmState === "pending" ? (
                <div className="pt-1.5 pl-3">
                  <Confirmation state={confirmState}>
                    <ConfirmationHeader>
                      <ConfirmationTitle>
                        Publish preview deployment?
                      </ConfirmationTitle>
                      <ConfirmationDescription>
                        Confirm before running the shell command for this tool
                        call.
                      </ConfirmationDescription>
                    </ConfirmationHeader>
                    <ConfirmationCommand>
                      vercel deploy --preview
                    </ConfirmationCommand>
                    <ConfirmationActions>
                      <ConfirmationAction
                        variant="outline"
                        onClick={handleDeny}
                      >
                        Deny
                      </ConfirmationAction>
                      <ConfirmationAction
                        variant="secondary"
                        onClick={() => handleApprove(true)}
                      >
                        Always allow
                      </ConfirmationAction>
                      <ConfirmationAction
                        variant="default"
                        onClick={() => handleApprove(false)}
                      >
                        Allow
                      </ConfirmationAction>
                    </ConfirmationActions>
                    <ConfirmationStatus />
                  </Confirmation>
                </div>
              ) : null}
            </ToolCall>
          </ToolChainStep>
        </ToolChainContent>
      </ToolChain>
    </div>
  )
}
