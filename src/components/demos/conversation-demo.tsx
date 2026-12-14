"use client"

import * as React from "react"
import { CpuIcon, RotateCcwIcon, SparklesIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Checkpoint,
  CheckpointIcon,
  CheckpointLabel,
  CheckpointTrigger,
} from "@/components/ui/checkpoint"
import {
  Context,
  ContextBreakdown,
  ContextContent,
  ContextHeader,
  ContextTrigger,
} from "@/components/ui/context"
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from "@/components/ui/conversation"
import {
  Message,
  MessageActions,
  MessageContent,
  MessageCopyButton,
  MessageMarkdown,
} from "@/components/ui/message"
import {
  ModelSelector,
  ModelSelectorContent,
  ModelSelectorGroup,
  ModelSelectorItem,
  ModelSelectorTrigger,
  type ReasoningEffort,
} from "@/components/ui/model-selector"
import { ProgressiveBlur } from "@/components/ui/progressive-blur"
import {
  PromptInput,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
  type PromptInputStatus,
} from "@/components/ui/prompt-input"

interface DemoMsg {
  id: string
  role: "user" | "assistant"
  text: string
  flyIn?: boolean
  streaming?: boolean
}

const INITIAL_MESSAGES: DemoMsg[] = [
  {
    id: "1",
    role: "user",
    text: "How does Conversation layer messages beneath the floating composer?",
  },
  {
    id: "2",
    role: "assistant",
    text: "Conversation stays fixed-height and scrolls internally while ProgressiveBlur feathers both viewport edges.\n\nNo hard divider separates the thread from PromptInput — scrolling text passes smoothly behind the frosted glass composer.",
  },
  {
    id: "3",
    role: "user",
    text: "Try sending a follow-up prompt below to test fly-in and streaming.",
  },
  {
    id: "4",
    role: "assistant",
    text: "Go ahead! Newly sent prompts launch upward with Velvet's bouncy spring, auto-follow streams onto the canvas, and ModelSelector + Context live directly inside the floating composer bar.",
  },
]

const STREAM_RESPONSES = [
  "Streaming reply active: every incoming chunk grows the canvas smoothly while Conversation stays pinned above the floating PromptInput.\n\nScroll up at any time to watch prose pass beneath the ProgressiveBlur glass layer and reveal the floating scroll-to-bottom control.",
  "All checks passed across 85 registry items. You can switch model effort or inspect context window usage directly inside the composer below.",
]

const MODEL_LABELS: Record<string, string> = {
  "gpt-6.3-astra": "GPT-6.3 Astra",
  "gemini-4-pro": "Gemini 4 Pro",
}

export function ConversationDemo() {
  const [messages, setMessages] = React.useState<DemoMsg[]>(INITIAL_MESSAGES)
  const [draft, setDraft] = React.useState("")
  const [status, setStatus] = React.useState<PromptInputStatus>("ready")
  const [model, setModel] = React.useState("gpt-6.3-astra")
  const [effort, setEffort] = React.useState<ReasoningEffort>("medium")
  const [fastMode, setFastMode] = React.useState(false)
  const streamTimerRef = React.useRef<ReturnType<typeof setInterval> | null>(
    null
  )
  const replyIndexRef = React.useRef(0)

  const stopStreaming = React.useCallback(() => {
    if (streamTimerRef.current) {
      clearInterval(streamTimerRef.current)
      streamTimerRef.current = null
    }
    setMessages((prev) =>
      prev.map((m) => (m.streaming ? { ...m, streaming: false } : m))
    )
    setStatus("ready")
  }, [])

  React.useEffect(() => {
    return () => {
      if (streamTimerRef.current) clearInterval(streamTimerRef.current)
    }
  }, [])

  const sendMessage = (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || status !== "ready") return

    const userId = `u-${Date.now()}`
    const assistantId = `a-${Date.now() + 1}`
    const fullReply =
      STREAM_RESPONSES[replyIndexRef.current % STREAM_RESPONSES.length]
    replyIndexRef.current += 1
    const tokens = fullReply.split(/(\s+)/)

    setDraft("")
    setStatus("streaming")
    setMessages((prev) => [
      ...prev,
      { id: userId, role: "user", text: trimmed, flyIn: true },
      { id: assistantId, role: "assistant", text: "", streaming: true },
    ])

    let cursor = 0
    streamTimerRef.current = setInterval(() => {
      cursor += 2
      if (cursor >= tokens.length) {
        if (streamTimerRef.current) {
          clearInterval(streamTimerRef.current)
          streamTimerRef.current = null
        }
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, text: fullReply, streaming: false }
              : m
          )
        )
        setStatus("ready")
        return
      }
      const nextText = tokens.slice(0, cursor).join("")
      setMessages((prev) =>
        prev.map((m) => (m.id === assistantId ? { ...m, text: nextText } : m))
      )
    }, 40)
  }

  const usedTokens = 32_000 + messages.length * 6_400

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <div className="flex items-center justify-end gap-2">
        <Button
          variant="outline"
          size="xs"
          disabled={status !== "ready"}
          onClick={() =>
            sendMessage("Verify streaming auto-scroll and fly-in spring")
          }
        >
          <SparklesIcon data-icon="inline-start" />
          Try streaming
        </Button>
        <Button
          variant="ghost"
          size="xs"
          onClick={() => {
            stopStreaming()
            setMessages((prev) => (prev.length === 0 ? INITIAL_MESSAGES : []))
          }}
        >
          <RotateCcwIcon data-icon="inline-start" />
          {messages.length === 0 ? "Restore" : "Empty state"}
        </Button>
      </div>

      <div className="relative h-[450px] w-full overflow-hidden rounded-3xl border border-border/80 bg-card/55">
        <Conversation progressiveBlur="top" className="h-full">
          <ConversationContent contentClassName="gap-5 px-4 pt-6 pb-36">
            {messages.length === 0 ? (
              <ConversationEmptyState
                icon={<SparklesIcon />}
                title="Start a conversation"
                description="Send a prompt below to see the Q-bouncy fly-in entrance and live token streaming."
              />
            ) : (
              messages.map((msg, idx) => (
                <React.Fragment key={msg.id}>
                  {idx === 2 ? (
                    <Checkpoint>
                      <CheckpointIcon />
                      <CheckpointLabel>Checkpoint · Initial setup</CheckpointLabel>
                      <CheckpointTrigger
                        onClick={() => setMessages(INITIAL_MESSAGES.slice(0, 2))}
                      >
                        Restore
                      </CheckpointTrigger>
                    </Checkpoint>
                  ) : null}
                  <Message
                    from={msg.role}
                    entrance={msg.flyIn ? "fly-in" : "fade"}
                  >
                    {msg.role === "user" ? (
                      <MessageContent>{msg.text}</MessageContent>
                    ) : (
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <MessageContent>
                          <MessageMarkdown isStreaming={msg.streaming}>
                            {msg.text}
                          </MessageMarkdown>
                        </MessageContent>
                        {!msg.streaming && msg.text ? (
                          <MessageActions revealOnHover>
                            <MessageCopyButton value={msg.text} />
                          </MessageActions>
                        ) : null}
                      </div>
                    )}
                  </Message>
                </React.Fragment>
              ))
            )}
          </ConversationContent>
          <ConversationScrollButton wrapperClassName="bottom-32" />
        </Conversation>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20">
          <ProgressiveBlur
            direction="bottom"
            blur={20}
            layers={6}
            className="h-36"
          />
          <div className="pointer-events-auto relative z-10 px-3 pt-4 pb-3">
            <PromptInput
              status={status}
              onStop={stopStreaming}
              onSubmit={(e) => {
                e.preventDefault()
                sendMessage(draft)
              }}
              className="bg-card/70 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.28)] backdrop-blur-xl dark:bg-card/65"
            >
              <PromptInputTextarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Send a message to test fly-in & streaming..."
              />
              <PromptInputToolbar>
                <PromptInputTools>
                  <ModelSelector
                    value={model}
                    modelLabel={MODEL_LABELS[model]}
                    onValueChange={setModel}
                    effort={effort}
                    onEffortChange={setEffort}
                    fastMode={fastMode}
                    onFastModeChange={setFastMode}
                  >
                    <ModelSelectorTrigger />
                    <ModelSelectorContent>
                      <ModelSelectorGroup label="Models">
                        <ModelSelectorItem
                          value="gpt-6.3-astra"
                          name="GPT-6.3 Astra"
                          badge="New"
                          icon={<SparklesIcon />}
                        />
                        <ModelSelectorItem
                          value="gemini-4-pro"
                          name="Gemini 4 Pro"
                          badge="1M"
                          icon={<CpuIcon />}
                        />
                      </ModelSelectorGroup>
                    </ModelSelectorContent>
                  </ModelSelector>
                </PromptInputTools>

                <div className="flex items-center gap-1.5">
                  <Context
                    usedTokens={usedTokens}
                    maxTokens={200_000}
                    modelId={model}
                    usage={{
                      inputTokens: Math.round(usedTokens * 0.6),
                      cachedInputTokens: Math.round(usedTokens * 0.25),
                      outputTokens: Math.round(usedTokens * 0.15),
                    }}
                  >
                    <ContextTrigger />
                    <ContextContent>
                      <ContextHeader />
                      <ContextBreakdown />
                    </ContextContent>
                  </Context>
                  <PromptInputSubmit />
                </div>
              </PromptInputToolbar>
            </PromptInput>
          </div>
        </div>
      </div>
    </div>
  )
}
