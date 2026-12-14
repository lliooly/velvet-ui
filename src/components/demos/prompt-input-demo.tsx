"use client"

import * as React from "react"
import { GlobeIcon, PaperclipIcon, SparklesIcon } from "lucide-react"

import {
  PromptInput,
  PromptInputAttachment,
  PromptInputAttachments,
  PromptInputButton,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
  type PromptInputStatus,
} from "@/components/ui/prompt-input"

interface AttachmentItem {
  id: string
  name: string
  meta: string
}

const SAMPLE_FILES: AttachmentItem[] = [
  { id: "motion", name: "motion.tsx", meta: "15 KB" },
  { id: "spec", name: "agent-spec.md", meta: "4.2 KB" },
]

export function PromptInputDemo() {
  const [value, setValue] = React.useState("")
  const [status, setStatus] = React.useState<PromptInputStatus>("ready")
  const [webSearch, setWebSearch] = React.useState(false)
  const [attachments, setAttachments] = React.useState<AttachmentItem[]>([
    SAMPLE_FILES[0],
  ])
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!value.trim() && attachments.length === 0) return
    setValue("")
    setStatus("submitted")
    timerRef.current = setTimeout(() => {
      setStatus("streaming")
      timerRef.current = setTimeout(() => {
        setStatus("ready")
      }, 2600)
    }, 550)
  }

  const handleStop = () => {
    if (timerRef.current) clearTimeout(timerRef.current)
    setStatus("ready")
  }

  const addSampleFile = () => {
    const next =
      SAMPLE_FILES.find((f) => !attachments.some((a) => a.id === f.id)) ?? {
        id: `file-${Date.now()}`,
        name: `context-${attachments.length + 1}.json`,
        meta: "2.1 KB",
      }
    setAttachments((prev) => [...prev, next])
  }

  return (
    <div className="w-full max-w-lg">
      <PromptInput
        status={status}
        onStop={handleStop}
        onSubmit={handleSubmit}
        onFilesAdd={(files) => {
          setAttachments((prev) => [
            ...prev,
            ...files.map((file, idx) => ({
              id: `${file.name}-${Date.now()}-${idx}`,
              name: file.name,
              meta: `${Math.max(1, Math.round(file.size / 1024))} KB`,
            })),
          ])
        }}
      >
        <PromptInputAttachments>
          {attachments.map((file) => (
            <PromptInputAttachment
              key={file.id}
              name={file.name}
              meta={file.meta}
              onRemove={() =>
                setAttachments((prev) => prev.filter((a) => a.id !== file.id))
              }
            />
          ))}
        </PromptInputAttachments>

        <PromptInputTextarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Click to feel the bounce & breathing caret... (Enter to send)"
        />

        <PromptInputToolbar>
          <PromptInputTools>
            <PromptInputButton onClick={addSampleFile}>
              <PaperclipIcon className="size-3.5" />
              Attach
            </PromptInputButton>
            <PromptInputButton
              variant={webSearch ? "secondary" : "ghost"}
              onClick={() => setWebSearch((prev) => !prev)}
            >
              <GlobeIcon className="size-3.5" />
              Search
            </PromptInputButton>
            <PromptInputButton disabled>
              <SparklesIcon className="size-3.5" />
              Reasoning
            </PromptInputButton>
          </PromptInputTools>

          <PromptInputSubmit allowEmptySubmit={attachments.length > 0} />
        </PromptInputToolbar>
      </PromptInput>
    </div>
  )
}
