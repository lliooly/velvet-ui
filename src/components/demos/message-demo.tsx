"use client"

import * as React from "react"
import {
  PlayIcon,
  RotateCcwIcon,
  SparklesIcon,
  ThumbsUpIcon,
  UserIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Message,
  MessageAction,
  MessageActions,
  MessageAvatar,
  MessageBranch,
  MessageBranchCounter,
  MessageBranchNav,
  MessageBranchNext,
  MessageBranchPrevious,
  MessageContent,
  MessageCopyButton,
  MessageMarkdown,
} from "@/components/ui/message"
import { TooltipProvider } from "@/components/ui/tooltip"

const ASSISTANT_VERSIONS = [
  "Modern Agent responses render directly on the canvas with zero chrome around assistant prose — keeping reading focus tight while preserving full Markdown support.\n\nPass ReactMarkdown + remarkGfm into MessageMarkdownProvider to automatically upgrade fenced code blocks into Velvet CodeBlock with copy feedback and line wrap.",
  "Need a classic IM chat layout instead? Toggle IM avatars above or pass variant=\"contained\" on MessageContent and compose MessageAvatar alongside any message turn.",
]

export function MessageDemo() {
  const [branch, setBranch] = React.useState(0)
  const [liked, setLiked] = React.useState(false)
  const [showAvatars, setShowAvatars] = React.useState(false)
  const [isStreaming, setIsStreaming] = React.useState(false)
  const [streamedText, setStreamedText] = React.useState<string | null>(null)
  const timerRef = React.useRef<ReturnType<typeof setInterval> | null>(null)

  const currentReply = ASSISTANT_VERSIONS[branch]
  const displayedReply = streamedText ?? currentReply

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  const replayStream = () => {
    if (timerRef.current) clearInterval(timerRef.current)
    const tokens = currentReply.split(/(\s+)/)
    let cursor = 0
    setIsStreaming(true)
    setStreamedText("")
    timerRef.current = setInterval(() => {
      cursor += 2
      if (cursor >= tokens.length) {
        if (timerRef.current) clearInterval(timerRef.current)
        timerRef.current = null
        setStreamedText(null)
        setIsStreaming(false)
        return
      }
      setStreamedText(tokens.slice(0, cursor).join(""))
    }, 36)
  }

  return (
    <TooltipProvider>
      <div className="flex w-full max-w-lg flex-col gap-4">
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="outline"
            size="xs"
            disabled={isStreaming}
            onClick={replayStream}
          >
            <PlayIcon data-icon="inline-start" />
            {isStreaming ? "Streaming..." : "Stream reply"}
          </Button>
          <Button
            variant={showAvatars ? "secondary" : "ghost"}
            size="xs"
            onClick={() => setShowAvatars((prev) => !prev)}
          >
            <UserIcon data-icon="inline-start" />
            {showAvatars ? "Canvas mode" : "IM avatars"}
          </Button>
        </div>

        <div className="flex flex-col gap-5 rounded-3xl border border-border/75 bg-card/45 p-5 backdrop-blur-md">
          <Message from="user">
            {showAvatars ? <MessageAvatar fallback="Y" /> : null}
            <MessageContent>
              How is Message structured differently from Conversation?
            </MessageContent>
          </Message>

          <Message from="assistant">
            {showAvatars ? (
              <MessageAvatar>
                <SparklesIcon />
              </MessageAvatar>
            ) : null}
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <MessageContent variant={showAvatars ? "contained" : "flat"}>
                <MessageMarkdown isStreaming={isStreaming}>
                  {displayedReply}
                </MessageMarkdown>
              </MessageContent>
              <MessageActions>
                <MessageCopyButton value={currentReply} />
                <MessageAction
                  tooltip="Regenerate"
                  onClick={() => {
                    if (timerRef.current) clearInterval(timerRef.current)
                    setIsStreaming(false)
                    setStreamedText(null)
                    setBranch((prev) => (prev + 1) % ASSISTANT_VERSIONS.length)
                  }}
                >
                  <RotateCcwIcon className="size-3.5" />
                </MessageAction>
                <MessageAction
                  tooltip={liked ? "Liked" : "Helpful"}
                  onClick={() => setLiked((prev) => !prev)}
                  className={liked ? "text-primary" : undefined}
                >
                  <ThumbsUpIcon className="size-3.5" />
                </MessageAction>
                <MessageBranch
                  branch={branch}
                  total={ASSISTANT_VERSIONS.length}
                  onBranchChange={(next) => {
                    if (timerRef.current) clearInterval(timerRef.current)
                    setIsStreaming(false)
                    setStreamedText(null)
                    setBranch(next)
                  }}
                  className="ml-1"
                >
                  <MessageBranchNav>
                    <MessageBranchPrevious />
                    <MessageBranchCounter />
                    <MessageBranchNext />
                  </MessageBranchNav>
                </MessageBranch>
              </MessageActions>
            </div>
          </Message>
        </div>
      </div>
    </TooltipProvider>
  )
}
