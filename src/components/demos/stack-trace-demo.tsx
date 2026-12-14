"use client"

import * as React from "react"

import {
  StackTrace,
  StackTraceActions,
  StackTraceContent,
  StackTraceCopyButton,
  StackTraceError,
  StackTraceFrames,
  StackTraceHeader,
} from "@/components/ui/stack-trace"

const SAMPLE_TRACE = `TypeError: Cannot read properties of undefined (reading 'scrollHeight')
    at syncHeight (src/components/ui/code-block.tsx:388:24)
    at ResizeObserver.callback (src/components/ui/code-block.tsx:414:7)
    at invokePassiveEffectCreate (node_modules/react-dom/cjs/react-dom-client.development.js:12842:18)
    at flushPassiveEffects (node_modules/react-dom/cjs/react-dom-client.development.js:13490:12)
    at processTicksAndRejections (node:internal/process/task_queues:95:5)`

export function StackTraceDemo() {
  const [openedFrame, setOpenedFrame] = React.useState<string | null>(null)

  return (
    <div className="flex w-full max-w-lg flex-col gap-2.5">
      <StackTrace
        trace={SAMPLE_TRACE}
        defaultOpen
        onFileClick={(file, line) =>
          setOpenedFrame(line ? `${file}:${line}` : file)
        }
      >
        <StackTraceHeader>
          <StackTraceError />
          <StackTraceActions>
            <StackTraceCopyButton />
          </StackTraceActions>
        </StackTraceHeader>
        <StackTraceContent>
          <StackTraceFrames />
        </StackTraceContent>
      </StackTrace>

      {openedFrame ? (
        <p className="px-2 font-mono text-[11px] text-muted-foreground">
          Jump to: <span className="text-foreground">{openedFrame}</span>
        </p>
      ) : null}
    </div>
  )
}
