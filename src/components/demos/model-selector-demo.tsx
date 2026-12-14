"use client"

import * as React from "react"
import { CpuIcon, SparklesIcon, ZapIcon } from "lucide-react"

import {
  ModelSelector,
  ModelSelectorContent,
  ModelSelectorGroup,
  ModelSelectorItem,
  ModelSelectorTrigger,
  type ReasoningEffort,
} from "@/components/ui/model-selector"
import {
  PromptInput,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
} from "@/components/ui/prompt-input"

const MODEL_LABELS: Record<string, string> = {
  "gpt-6.3-astra": "GPT-6.3 Astra",
  "gemini-4-pro": "Gemini 4 Pro",
  "claude-sonnet-4": "Claude Sonnet 4",
  "o4-mini": "o4-mini",
}

export function ModelSelectorDemo() {
  const [model, setModel] = React.useState("gpt-6.3-astra")
  const [effort, setEffort] = React.useState<ReasoningEffort>("medium")
  const [fastMode, setFastMode] = React.useState(false)
  const [draft, setDraft] = React.useState("")

  return (
    <div className="w-full max-w-lg">
      <PromptInput
        onSubmit={(e) => {
          e.preventDefault()
          setDraft("")
        }}
      >
        <PromptInputTextarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Click the model pill below to toggle Fast Mode, drag effort, or switch models..."
        />
        <PromptInputToolbar>
          <PromptInputTools>
            <ModelSelector
              value={model}
              modelLabel={MODEL_LABELS[model]}
              onValueChange={setModel}
              effort={effort}
              defaultEffort="medium"
              onEffortChange={setEffort}
              fastMode={fastMode}
              onFastModeChange={setFastMode}
            >
              <ModelSelectorTrigger />
              <ModelSelectorContent searchable>
                <ModelSelectorGroup label="Flagship">
                  <ModelSelectorItem
                    value="gpt-6.3-astra"
                    name="GPT-6.3 Astra"
                    description="Adaptive reasoning with 6-step effort slider"
                    badge="New"
                    icon={<SparklesIcon />}
                    keywords="openai astra reasoning"
                  />
                  <ModelSelectorItem
                    value="gemini-4-pro"
                    name="Gemini 4 Pro"
                    description="Deep reasoning & large codebase synthesis"
                    badge="1M"
                    icon={<SparklesIcon />}
                    keywords="google reasoning coding"
                  />
                  <ModelSelectorItem
                    value="claude-sonnet-4"
                    name="Claude Sonnet 4"
                    description="Balanced agentic coding & tool execution"
                    badge="Agent"
                    icon={<CpuIcon />}
                    keywords="anthropic coding"
                  />
                </ModelSelectorGroup>
                <ModelSelectorGroup label="Fast">
                  <ModelSelectorItem
                    value="o4-mini"
                    name="o4-mini"
                    description="Compact reasoning model for quick verification"
                    badge="Fast"
                    icon={<ZapIcon />}
                    keywords="openai quick"
                  />
                </ModelSelectorGroup>
              </ModelSelectorContent>
            </ModelSelector>
          </PromptInputTools>

          <PromptInputSubmit />
        </PromptInputToolbar>
      </PromptInput>
    </div>
  )
}
