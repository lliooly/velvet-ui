"use client"

import * as React from "react"
import { PaperclipIcon } from "lucide-react"

import {
  Context,
  ContextBreakdown,
  ContextContent,
  ContextFooter,
  ContextHeader,
  ContextTrigger,
} from "@/components/ui/context"
import {
  PromptInput,
  PromptInputAttachment,
  PromptInputAttachments,
  PromptInputButton,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
} from "@/components/ui/prompt-input"

interface ContextFile {
  id: string
  name: string
  meta: string
  tokens: number
}

const AVAILABLE_FILES: ContextFile[] = [
  { id: "motion", name: "src/lib/motion.tsx", meta: "18k tok", tokens: 18_400 },
  { id: "nav", name: "src/data/docs-nav.ts", meta: "14k tok", tokens: 14_200 },
  {
    id: "registry",
    name: "public/r/registry.json",
    meta: "62k tok",
    tokens: 62_000,
  },
  {
    id: "bundle",
    name: "dist/velvet-kit.d.ts",
    meta: "74k tok",
    tokens: 74_000,
  },
]

const BASE_SESSION_TOKENS = 24_600

export function ContextDemo() {
  const [files, setFiles] = React.useState<ContextFile[]>([
    AVAILABLE_FILES[0],
    AVAILABLE_FILES[1],
  ])
  const [draft, setDraft] = React.useState("")

  const fileTokens = files.reduce((sum, f) => sum + f.tokens, 0)
  const usedTokens = BASE_SESSION_TOKENS + fileTokens
  const maxTokens = 200_000

  const nextFile = AVAILABLE_FILES.find(
    (candidate) => !files.some((f) => f.id === candidate.id)
  )

  return (
    <div className="w-full max-w-lg">
      <PromptInput
        onSubmit={(e) => {
          e.preventDefault()
          setDraft("")
        }}
      >
        <PromptInputAttachments>
          {files.map((file) => (
            <PromptInputAttachment
              key={file.id}
              name={file.name}
              meta={file.meta}
              onRemove={() =>
                setFiles((prev) => prev.filter((item) => item.id !== file.id))
              }
            />
          ))}
        </PromptInputAttachments>

        <PromptInputTextarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Mount or remove context files to watch the token ring react..."
        />

        <PromptInputToolbar>
          <PromptInputTools>
            <PromptInputButton
              disabled={!nextFile}
              onClick={() => {
                if (nextFile) setFiles((prev) => [...prev, nextFile])
              }}
            >
              <PaperclipIcon className="size-3.5" />
              {nextFile ? `Mount ${nextFile.name.split("/").pop()}` : "All mounted"}
            </PromptInputButton>
          </PromptInputTools>

          <div className="flex items-center gap-1.5">
            <Context
              usedTokens={usedTokens}
              maxTokens={maxTokens}
              modelId="gpt-6.3-astra"
              usage={{
                inputTokens: Math.round(usedTokens * 0.56),
                cachedInputTokens: Math.round(usedTokens * 0.28),
                reasoningTokens: Math.round(usedTokens * 0.1),
                outputTokens: Math.round(usedTokens * 0.06),
              }}
            >
              <ContextTrigger />
              <ContextContent>
                <ContextHeader />
                <ContextBreakdown />
                <ContextFooter>
                  <span>Mounted files</span>
                  <span className="font-mono font-medium text-foreground">
                    {files.length}
                  </span>
                </ContextFooter>
              </ContextContent>
            </Context>

            <PromptInputSubmit allowEmptySubmit={files.length > 0} />
          </div>
        </PromptInputToolbar>
      </PromptInput>
    </div>
  )
}
