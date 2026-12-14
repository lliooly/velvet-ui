"use client"

import * as React from "react"
import { Code2Icon, CompassIcon, FileTextIcon, SparklesIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Message, MessageContent } from "@/components/ui/message"
import {
  PromptInput,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
} from "@/components/ui/prompt-input"
import {
  PromptSuggestion,
  PromptSuggestions,
} from "@/components/ui/prompt-suggestions"

const STARTER_CARDS = [
  {
    icon: <Code2Icon />,
    title: "Refactor API route",
    description: "Migrate streaming response handling to typed edge routes.",
  },
  {
    icon: <CompassIcon />,
    title: "Explain architecture",
    description: "Walk through how Velvet spring presets propagate timeScale.",
  },
  {
    icon: <FileTextIcon />,
    title: "Draft changelog",
    description: "Summarize recent commits into user-facing release notes.",
  },
  {
    icon: <SparklesIcon />,
    title: "Audit micro-interactions",
    description: "Check reduced-motion fallbacks across overlay components.",
  },
]

const FOLLOW_UPS = [
  "Show the streaming auto-scroll code",
  "Add react-markdown setup",
  "Compare gentle vs bouncy springs",
]

export function PromptSuggestionsDemo() {
  const [mode, setMode] = React.useState<"followup" | "starter">("followup")
  const [prompt, setPrompt] = React.useState("")

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="flex items-center justify-end gap-1.5">
        <Button
          variant={mode === "followup" ? "secondary" : "ghost"}
          size="xs"
          onClick={() => setMode("followup")}
        >
          Follow-up pills
        </Button>
        <Button
          variant={mode === "starter" ? "secondary" : "ghost"}
          size="xs"
          onClick={() => setMode("starter")}
        >
          Starter cards
        </Button>
      </div>

      <div className="flex flex-col gap-4 rounded-3xl border border-border/80 bg-card/45 p-4 backdrop-blur-md">
        {mode === "followup" ? (
          <>
            <div className="flex flex-col gap-3.5">
              <Message from="user" disableMotion>
                <MessageContent>
                  How should I organize AI components in Velvet UI?
                </MessageContent>
              </Message>
              <Message from="assistant" disableMotion>
                <MessageContent>
                  Keep foundational primitives like Code Block and Shimmer under
                  Components, and group the 7 Agent workflow surfaces under AI
                  Elements for quick discovery.
                </MessageContent>
              </Message>
            </div>

            <PromptSuggestions variant="pill">
              {FOLLOW_UPS.map((item) => (
                <PromptSuggestion key={item} onClick={() => setPrompt(item)}>
                  {item}
                </PromptSuggestion>
              ))}
            </PromptSuggestions>
          </>
        ) : (
          <PromptSuggestions variant="card">
            {STARTER_CARDS.map((card) => (
              <PromptSuggestion
                key={card.title}
                icon={card.icon}
                title={card.title}
                description={card.description}
                onClick={() => setPrompt(`${card.title}: ${card.description}`)}
              />
            ))}
          </PromptSuggestions>
        )}

        <PromptInput
          onSubmit={(e) => {
            e.preventDefault()
            setPrompt("")
          }}
        >
          <PromptInputTextarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Click a suggestion above to insert it here..."
          />
          <PromptInputToolbar>
            <PromptInputTools>
              <span className="px-1.5 text-[11px] text-muted-foreground">
                {prompt ? "Ready to send" : "Suggested follow-ups"}
              </span>
            </PromptInputTools>
            <PromptInputSubmit />
          </PromptInputToolbar>
        </PromptInput>
      </div>
    </div>
  )
}
