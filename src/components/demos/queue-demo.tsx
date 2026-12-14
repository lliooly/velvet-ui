"use client"

import * as React from "react"
import { ArrowUpIcon, Trash2Icon } from "lucide-react"

import {
  PromptInput,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
} from "@/components/ui/prompt-input"
import {
  Queue,
  QueueItem,
  QueueItemAction,
  QueueItemActions,
  QueueItemContent,
  QueueItemIndicator,
  QueueList,
  QueueSection,
  QueueSectionContent,
  QueueSectionTrigger,
} from "@/components/ui/queue"

interface QueuedPrompt {
  id: string
  text: string
  status: "running" | "queued" | "completed"
}

const INITIAL_ITEMS: QueuedPrompt[] = [
  {
    id: "1",
    text: "Rebuild public/r registry manifests after AI Elements update",
    status: "running",
  },
  {
    id: "2",
    text: "Check dark mode contrast on Terminal and Stack Trace",
    status: "queued",
  },
  {
    id: "3",
    text: "Replace Code Block collapse fade with ProgressiveBlur",
    status: "completed",
  },
]

export function QueueDemo() {
  const [items, setItems] = React.useState<QueuedPrompt[]>(INITIAL_ITEMS)
  const [draft, setDraft] = React.useState("")

  const pending = items.filter((i) => i.status !== "completed")
  const completed = items.filter((i) => i.status === "completed")

  const enqueuePrompt = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = draft.trim()
    if (!trimmed) return
    setItems((prev) => [
      ...prev,
      { id: `q-${Date.now()}`, text: trimmed, status: "queued" },
    ])
    setDraft("")
  }

  const promoteItem = (id: string) => {
    setItems((prev) => {
      const target = prev.find((i) => i.id === id)
      if (!target) return prev
      return [
        { ...target, status: "running" as const },
        ...prev
          .filter((i) => i.id !== id)
          .map((i) =>
            i.status === "running" ? { ...i, status: "queued" as const } : i
          ),
      ]
    })
  }

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id))
  }

  return (
    <div className="flex w-full max-w-lg flex-col gap-2.5">
      <Queue>
        <QueueSection defaultOpen completed={pending.length === 0}>
          <QueueSectionTrigger count={pending.length}>
            Queued while agent is running
          </QueueSectionTrigger>
          <QueueSectionContent>
            <QueueList>
              {pending.map((item) => (
                <QueueItem key={item.id} status={item.status}>
                  <QueueItemIndicator status={item.status} />
                  <QueueItemContent>{item.text}</QueueItemContent>
                  <QueueItemActions>
                    {item.status === "queued" ? (
                      <QueueItemAction
                        aria-label="Run now"
                        onClick={() => promoteItem(item.id)}
                      >
                        <ArrowUpIcon className="size-3" />
                      </QueueItemAction>
                    ) : null}
                    <QueueItemAction
                      aria-label="Remove from queue"
                      onClick={() => removeItem(item.id)}
                    >
                      <Trash2Icon className="size-3" />
                    </QueueItemAction>
                  </QueueItemActions>
                </QueueItem>
              ))}
            </QueueList>
          </QueueSectionContent>
        </QueueSection>

        {completed.length > 0 ? (
          <QueueSection defaultOpen={false}>
            <QueueSectionTrigger count={completed.length}>
              Completed
            </QueueSectionTrigger>
            <QueueSectionContent>
              <QueueList>
                {completed.map((item) => (
                  <QueueItem key={item.id} status="completed">
                    <QueueItemIndicator status="completed" />
                    <QueueItemContent completed>{item.text}</QueueItemContent>
                  </QueueItem>
                ))}
              </QueueList>
            </QueueSectionContent>
          </QueueSection>
        ) : null}
      </Queue>

      <PromptInput status="ready" onSubmit={enqueuePrompt}>
        <PromptInputTextarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Add a follow-up instruction to the queue... (Enter)"
        />
        <PromptInputToolbar>
          <PromptInputTools>
            <span className="px-1.5 text-[11px] text-muted-foreground">
              Agent busy · new prompts queue above
            </span>
          </PromptInputTools>
          <PromptInputSubmit />
        </PromptInputToolbar>
      </PromptInput>
    </div>
  )
}
