import type { ComponentDoc } from "@/data/components"

const REGISTRY_BASE = "https://velvet.shishishi.cc/r"

export type AISlug =
  | "checkpoint"
  | "code-block"
  | "confirmation"
  | "context"
  | "conversation"
  | "file-tree"
  | "message"
  | "model-selector"
  | "plan"
  | "prompt-input"
  | "prompt-suggestions"
  | "queue"
  | "reasoning"
  | "shimmer"
  | "sources"
  | "stack-trace"
  | "subagent"
  | "task"
  | "terminal"
  | "test-results"
  | "tool-call"

export const AI_COMPONENT_DOCS: Record<AISlug, ComponentDoc> = {
  "code-block": {
    slug: "code-block",
    title: "Code Block",
    description:
      "Frosted code surface with language header, line wrap toggle, spring copy feedback, ProgressiveBlur collapsible preview, and custom highlighter slot.",
    spring: "bouncy",
    dependencies: ["lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/code-block.json`,
    sourcePath: "src/components/ui/code-block.tsx",
    usageImport: `import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
  CodeBlockWrapButton,
} from "@/components/ui/code-block"`,
    usageCode: `<CodeBlock code={snippet} language="tsx" collapsible>
  <CodeBlockHeader>
    <CodeBlockTitle showIcon>route.ts</CodeBlockTitle>
    <CodeBlockActions>
      <CodeBlockWrapButton />
      <CodeBlockCopyButton copyLabel="Copy" copiedLabel="Copied" />
    </CodeBlockActions>
  </CodeBlockHeader>
  <CodeBlockContent showLineNumbers />
</CodeBlock>`,
    previewTitle: "AI Code Block",
    previewDescription:
      "Composable code container with copy micro-spring, line-wrap toggle, and smooth collapse.",
    examples: [],
    props: [
      {
        name: "code",
        type: "string",
        description: "Raw source code string used for copy and default rendering.",
      },
      {
        name: "language",
        type: "string",
        description: "Language label displayed in CodeBlockTitle (e.g. tsx, bash, json).",
      },
      {
        name: "defaultWrap",
        type: "boolean",
        defaultValue: "false",
        description: "Initial soft line-wrap state.",
      },
      {
        name: "collapsible",
        type: "boolean",
        defaultValue: "false",
        description: "Enables a collapsible max-height preview with expand/collapse toggle.",
      },
      {
        name: "defaultCollapsed",
        type: "boolean",
        defaultValue: "false",
        description: "Initial collapsed state when collapsible is enabled.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables Velvet spring animations inside the code block.",
      },
    ],
  },

  conversation: {
    slug: "conversation",
    title: "Conversation",
    description:
      "Auto-sticking AI chat viewport paired with PromptInput — follows live streaming output, pauses when scrolling up, softens edges with ProgressiveBlur, and floats a bouncy scroll-to-bottom control.",
    spring: "bouncy",
    dependencies: ["lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/conversation.json`,
    sourcePath: "src/components/ui/conversation.tsx",
    usageImport: `import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from "@/components/ui/conversation"`,
    usageCode: `<Conversation className="h-[520px]">
  <ConversationContent>
    {messages.length === 0 ? (
      <ConversationEmptyState
        title="How can I help today?"
        description="Ask a question, paste code, or attach files to start."
      />
    ) : (
      messages.map((msg) => <Message key={msg.id} from={msg.role}>{/* ... */}</Message>)
    )}
  </ConversationContent>
  <ConversationScrollButton />
</Conversation>`,
    previewTitle: "Conversation Viewport",
    previewDescription:
      "Smart stick-to-bottom scroll container with ProgressiveBlur edge masks.",
    examples: [],
    props: [
      {
        name: "autoScroll",
        type: "boolean",
        defaultValue: "true",
        description: "Automatically follows growing streaming content while pinned to the bottom.",
      },
      {
        name: "threshold",
        type: "number",
        defaultValue: "48",
        description: "Distance in pixels from the bottom still treated as pinned.",
      },
      {
        name: "progressiveBlur",
        type: `false | "top" | "bottom" | "both"`,
        defaultValue: `"both"`,
        description: "Renders subtle ProgressiveBlur masks at the top/bottom edges of the viewport.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables spring transitions for the empty state and scroll button.",
      },
    ],
  },

  message: {
    slug: "message",
    title: "Message",
    description:
      "Composable AI message primitives with modern canvas defaults (optional MessageAvatar for IM layouts), fly-in spring entrance, action toolbars, version branches, and a zero-dependency react-markdown adapter.",
    spring: "bouncy",
    dependencies: ["class-variance-authority", "lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/message.json`,
    sourcePath: "src/components/ui/message.tsx",
    usageImport: `// Recommended: pnpm add react-markdown remark-gfm
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import {
  Message,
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
  MessageMarkdownProvider,
} from "@/components/ui/message"`,
    usageCode: `// Configure react-markdown once at the chat or app root:
<MessageMarkdownProvider
  renderer={ReactMarkdown}
  remarkPlugins={[remarkGfm]}
>
  <Message from="assistant">
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <MessageContent>
        <MessageMarkdown isStreaming={isStreaming}>
          {assistantMarkdown}
        </MessageMarkdown>
      </MessageContent>
      <MessageActions>
        <MessageCopyButton value={assistantMarkdown} />
        <MessageBranch total={2}>
          <MessageBranchNav>
            <MessageBranchPrevious />
            <MessageBranchCounter />
            <MessageBranchNext />
          </MessageBranchNav>
        </MessageBranch>
      </MessageActions>
    </div>
  </Message>
</MessageMarkdownProvider>`,
    previewTitle: "AI Message & Markdown Adapter",
    previewDescription:
      "Role-aware chat message primitives with a drop-in react-markdown adapter and Velvet CodeBlock upgrade.",
    examples: [],
    props: [
      {
        name: "from",
        type: `"user" | "assistant" | "system"`,
        defaultValue: `"assistant"`,
        description: "Author role controlling alignment and default MessageContent variant.",
      },
      {
        name: "entrance",
        type: `"fade" | "fly-in"`,
        defaultValue: `"fade"`,
        description: "Entrance animation; use \"fly-in\" for newly sent prompts launching upward with Velvet's bouncy spring.",
      },
      {
        name: "MessageContent.variant",
        type: `"flat" | "contained" | "bubble" | "subtle" | "system"`,
        defaultValue: `"flat" (assistant) / "bubble" (user)`,
        description: "Surface styling variant of the message body.",
      },
      {
        name: "MessageMarkdown.renderer",
        type: "VelvetMarkdownRenderer",
        description: "Recommended: pass ReactMarkdown from `react-markdown` (or set once via MessageMarkdownProvider). Falls back to formatted text when omitted.",
      },
      {
        name: "MessageMarkdown.remarkPlugins",
        type: "readonly unknown[]",
        description: "Optional remark plugins (such as `[remarkGfm]`) forwarded to the Markdown renderer.",
      },
      {
        name: "MessageMarkdown.components",
        type: "VelvetMarkdownComponents",
        description: "Overrides merged on top of `velvetMarkdownComponents` (which auto-upgrades fenced code blocks to Velvet CodeBlock).",
      },
      {
        name: "MessageMarkdown.isStreaming",
        type: "boolean",
        defaultValue: "false",
        description: "Shows a subtle animated streaming caret while tokens are arriving.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables entrance, copy feedback, and branch counter animations.",
      },
    ],
  },

  "prompt-input": {
    slug: "prompt-input",
    title: "Prompt Input",
    description:
      "Multimodal AI prompt composer with tactile click-pulse spring, breathing Velvet caret (IME & selection safe), auto-growing textarea, attachments, and morphing submit/stop button.",
    spring: "gentle",
    dependencies: ["lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/prompt-input.json`,
    sourcePath: "src/components/ui/prompt-input.tsx",
    usageImport: `import {
  PromptInput,
  PromptInputAttachment,
  PromptInputAttachments,
  PromptInputButton,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
} from "@/components/ui/prompt-input"`,
    usageCode: `<PromptInput
  status={status}
  onStop={stop}
  onFilesAdd={handleFiles}
  onSubmit={(e) => {
    e.preventDefault()
    sendMessage()
  }}
>
  <PromptInputAttachments>
    {files.map((file) => (
      <PromptInputAttachment
        key={file.id}
        name={file.name}
        onRemove={() => removeFile(file.id)}
      />
    ))}
  </PromptInputAttachments>
  <PromptInputTextarea
    value={input}
    onChange={(e) => setInput(e.target.value)}
    placeholder="Ask anything..."
  />
  <PromptInputToolbar>
    <PromptInputTools>
      <PromptInputButton onClick={openPicker}>Attach</PromptInputButton>
    </PromptInputTools>
    <PromptInputSubmit />
  </PromptInputToolbar>
</PromptInput>`,
    previewTitle: "Prompt Composer",
    previewDescription:
      "Frosted multimodal prompt input with spring attachments and status-aware submit button.",
    examples: [],
    props: [
      {
        name: "status",
        type: `"ready" | "submitted" | "streaming" | "error"`,
        defaultValue: `"ready"`,
        description: "Generation status controlling PromptInputSubmit icon and stop behavior.",
      },
      {
        name: "onStop",
        type: "() => void",
        description: "Invoked when clicking PromptInputSubmit while status is streaming or submitted.",
      },
      {
        name: "onFilesAdd",
        type: "(files: File[]) => void",
        description: "Called when files are dropped onto the composer or pasted into the textarea.",
      },
      {
        name: "PromptInputTextarea.submitOnEnter",
        type: "boolean",
        defaultValue: "true",
        description: "Submits the form on Enter while preserving Shift+Enter newlines and IME composition.",
      },
      {
        name: "PromptInputTextarea.maxHeight",
        type: "number",
        defaultValue: "200",
        description: "Maximum auto-resize height in pixels before scrolling.",
      },
      {
        name: "PromptInputTextarea.breathingCaret",
        type: "boolean",
        defaultValue: "true",
        description: "Replaces harsh native blinking with a smooth breathing Velvet caret; automatically falls back during IME composition or text selection.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables attachment layout springs and submit button morphing.",
      },
    ],
  },

  "prompt-suggestions": {
    slug: "prompt-suggestions",
    title: "Prompt Suggestions",
    description:
      "Follow-up prompt pills with quick-insert corner arrows and empty-state starter cards with staggered spring entrances and Velvet liquid sheen.",
    spring: "gentle",
    dependencies: ["class-variance-authority", "lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/prompt-suggestions.json`,
    sourcePath: "src/components/ui/prompt-suggestions.tsx",
    usageImport: `import {
  PromptSuggestion,
  PromptSuggestions,
} from "@/components/ui/prompt-suggestions"`,
    usageCode: `<PromptSuggestions variant="pill">
  <PromptSuggestion onClick={() => send("Summarize this architecture")}>
    Summarize this architecture
  </PromptSuggestion>
  <PromptSuggestion onClick={() => send("Write unit tests")}>
    Write unit tests
  </PromptSuggestion>
</PromptSuggestions>`,
    previewTitle: "Prompt Suggestions",
    previewDescription:
      "Staggered follow-up pills and empty-state starter cards.",
    examples: [],
    props: [
      {
        name: "variant",
        type: `"pill" | "card"`,
        defaultValue: `"pill"`,
        description: "Visual layout mode for inline follow-ups or multi-column starter cards.",
      },
      {
        name: "stagger",
        type: "number",
        defaultValue: "0.04",
        description: "Delay in seconds between consecutive item entrances.",
      },
      {
        name: "scrollable",
        type: "boolean",
        defaultValue: "false",
        description: "Keeps pill suggestions on a single horizontally scrollable row.",
      },
      {
        name: "PromptSuggestion.showArrow",
        type: "boolean",
        defaultValue: "true (text-only pills)",
        description: "Displays a curved corner arrow on text-only pill suggestions to signal quick insertion.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables staggered entrance and liquid press/sheen feedback.",
      },
    ],
  },

  reasoning: {
    slug: "reasoning",
    title: "Reasoning",
    description:
      "Collapsible chain-of-thought disclosure with live token streaming, ghost-button liquid sheen trigger, elapsed thinking timer, and wrap-safe bouncy spring expansion.",
    spring: "bouncy",
    dependencies: ["@base-ui/react", "lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/reasoning.json`,
    sourcePath: "src/components/ui/reasoning.tsx",
    usageImport: `import {
  Reasoning,
  ReasoningContent,
  ReasoningTrigger,
} from "@/components/ui/reasoning"`,
    usageCode: `<Reasoning isStreaming={isThinking} autoCollapse>
  <ReasoningTrigger />
  <ReasoningContent>
    {reasoningText}
  </ReasoningContent>
</Reasoning>`,
    previewTitle: "Reasoning Block",
    previewDescription:
      "Auto-expanding thought trace with elapsed timer and smooth spring collapse.",
    examples: [],
    props: [
      {
        name: "isStreaming",
        type: "boolean",
        defaultValue: "false",
        description: "Marks reasoning as actively streaming, enabling shimmer, live timer, and auto-scroll.",
      },
      {
        name: "duration",
        type: "number",
        description: "Explicit duration in seconds; measured automatically while streaming if omitted.",
      },
      {
        name: "autoCollapse",
        type: "boolean",
        defaultValue: "true",
        description: "Automatically opens when streaming begins and collapses cleanly after it ends.",
      },
      {
        name: "autoCollapseDelay",
        type: "number",
        defaultValue: "700",
        description: "Delay in milliseconds before collapsing once streaming finishes.",
      },
      {
        name: "ReasoningContent.maxHeight",
        type: "number",
        defaultValue: "280",
        description: "Maximum height in pixels of the scrollable reasoning trace.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables collapsible spring and shimmer animations.",
      },
    ],
  },

  shimmer: {
    slug: "shimmer",
    title: "Shimmer",
    description:
      "Restrained directional text shimmer and rolling AgentStatus ticker tuned to Velvet Motion timeScale and reduced-motion accessibility.",
    spring: "snappy",
    dependencies: ["lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/shimmer.json`,
    sourcePath: "src/components/ui/shimmer.tsx",
    usageImport: `import { AgentStatus, TextShimmer } from "@/components/ui/shimmer"`,
    usageCode: `<AgentStatus
  label="Searching project documentation..."
  statusKey={stepIndex}
/>

<TextShimmer duration={2.2}>Generating response...</TextShimmer>`,
    previewTitle: "Text Shimmer & Agent Status",
    previewDescription:
      "Smooth highlight sweep and vertical spring status transitions.",
    examples: [],
    props: [
      {
        name: "TextShimmer.duration",
        type: "number",
        defaultValue: "2.2",
        description: "Highlight sweep cycle duration in seconds.",
      },
      {
        name: "TextShimmer.spread",
        type: "number",
        defaultValue: "2",
        description: "Controls highlight band width relative to text length.",
      },
      {
        name: "TextShimmer.active",
        type: "boolean",
        defaultValue: "true",
        description: "Set to false to settle into static muted text.",
      },
      {
        name: "AgentStatus.label",
        type: "React.ReactNode",
        description: "Active status text rolled in when label or statusKey changes.",
      },
      {
        name: "AgentStatus.showSpinner",
        type: "boolean",
        defaultValue: "true",
        description: "Displays the Velvet Spinner when no custom icon is provided.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables shimmer sweep and vertical status transitions.",
      },
    ],
  },

  sources: {
    slug: "sources",
    title: "Sources",
    description:
      "Inline hoverable citation pills backed by HoverCard, a tactile Velvet trigger pill, and interactive liquid-sheen reference cards for grounded AI answers.",
    spring: "bouncy",
    dependencies: ["@base-ui/react", "lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/sources.json`,
    sourcePath: "src/components/ui/sources.tsx",
    usageImport: `import {
  InlineCitation,
  SourceItem,
  Sources,
  SourcesContent,
  SourcesTrigger,
} from "@/components/ui/sources"`,
    usageCode: `<p>
  Velvet UI builds on Base UI and Motion
  <InlineCitation
    label={1}
    title="Velvet UI Documentation"
    href="https://velvet.shishishi.cc"
    excerpt="Quasi-critical spring presets with timeScale calibration."
  />.
</p>

<Sources>
  <SourcesTrigger count={2} />
  <SourcesContent>
    <SourceItem
      index={1}
      title="Velvet UI Documentation"
      href="https://velvet.shishishi.cc"
    />
  </SourcesContent>
</Sources>`,
    previewTitle: "Inline Citations & Sources",
    previewDescription:
      "Hoverable citation badges and collapsible source cards.",
    examples: [],
    props: [
      {
        name: "InlineCitation.label",
        type: "React.ReactNode",
        description: "Citation badge text such as a numeric index or short domain.",
      },
      {
        name: "InlineCitation.title",
        type: "React.ReactNode",
        description: "Title displayed inside the frosted HoverCard preview.",
      },
      {
        name: "InlineCitation.excerpt",
        type: "React.ReactNode",
        description: "Optional quoted snippet previewed on hover.",
      },
      {
        name: "SourcesTrigger.count",
        type: "number",
        description: "Number of referenced sources used for the default trigger label.",
      },
      {
        name: "SourcesTrigger.favicons",
        type: "string[]",
        description: "Optional list of favicon URLs rendered as a compact stacked group.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables HoverCard and Collapsible spring animations.",
      },
    ],
  },

  "tool-call": {
    slug: "tool-call",
    title: "Tool Call",
    description:
      "Collapsible agent tool invocation card and vertical ToolChain timeline with tactile liquid headers, wrap-safe bouncy expansion, live payload views, and human-in-the-loop approvals.",
    spring: "bouncy",
    dependencies: ["@base-ui/react", "lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/tool-call.json`,
    sourcePath: "src/components/ui/tool-call.tsx",
    usageImport: `import {
  ToolCall,
  ToolCallApproval,
  ToolCallContent,
  ToolCallHeader,
  ToolCallInput,
  ToolCallOutput,
  ToolChain,
  ToolChainContent,
  ToolChainStep,
  ToolChainTrigger,
} from "@/components/ui/tool-call"`,
    usageCode: `<ToolChain defaultOpen>
  <ToolChainTrigger>Used 2 tools</ToolChainTrigger>
  <ToolChainContent>
    <ToolChainStep status="success" title="Search docs" durationMs={240}>
      <ToolCall name="search_docs" status="success" durationMs={240}>
        <ToolCallHeader summary="velvetSprings" />
        <ToolCallContent>
          <ToolCallInput data={{ query: "velvetSprings" }} />
          <ToolCallOutput data={{ hits: 3 }} />
        </ToolCallContent>
      </ToolCall>
    </ToolChainStep>
    <ToolChainStep status="awaiting-approval" title="Run deployment">
      <ToolCall name="deploy_preview" status="awaiting-approval">
        <ToolCallHeader summary="production" />
        <ToolCallApproval
          description="Deploy current branch to preview environment?"
          onApprove={approve}
          onDeny={deny}
        />
      </ToolCall>
    </ToolChainStep>
  </ToolChainContent>
</ToolChain>`,
    previewTitle: "Tool Call & Tool Chain",
    previewDescription:
      "Execution cards, status transitions, payload inspectors, and approval bars.",
    examples: [],
    props: [
      {
        name: "name",
        type: "string",
        description: "Tool name rendered in monospace inside ToolCallHeader.",
      },
      {
        name: "status",
        type: `"pending" | "running" | "awaiting-approval" | "success" | "error" | "denied"`,
        defaultValue: `"pending"`,
        description: "Current execution state driving status icon morphing and semantic styling.",
      },
      {
        name: "variant",
        type: `"minimal" | "card"`,
        defaultValue: `"minimal"`,
        description: "Borderless modern Agent row (minimal) or boxed container (card).",
      },
      {
        name: "ToolCallHeader.meta",
        type: "React.ReactNode",
        description: "Optional trailing metadata such as line ranges (#L18-55) or diff stats (+12 -4).",
      },
      {
        name: "durationMs",
        type: "number",
        description: "Optional execution latency in milliseconds.",
      },
      {
        name: "ToolCallInput.data / ToolCallOutput.data",
        type: "unknown",
        description: "Structured payload automatically pretty-printed as JSON with copy button.",
      },
      {
        name: "ToolCallApproval.onApprove / onDeny",
        type: "() => void",
        description: "Human-in-the-loop confirmation callbacks for sensitive tool calls.",
      },
      {
        name: "autoCollapse / autoCollapseDelay",
        type: "boolean / number",
        defaultValue: "true / 700",
        description: "Automatically opens when status enters running and collapses once status reaches success (stays open on errors).",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables status icon transitions, shimmer, and collapsible springs.",
      },
    ],
  },

  checkpoint: {
    slug: "checkpoint",
    title: "Checkpoint",
    description:
      "Minimal conversation timeline marker with a tactile Velvet restore trigger and spring checkmark feedback for rolling back agent turns.",
    spring: "micro",
    dependencies: ["lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/checkpoint.json`,
    sourcePath: "src/components/ui/checkpoint.tsx",
    usageImport: `import {
  Checkpoint,
  CheckpointIcon,
  CheckpointLabel,
  CheckpointTrigger,
} from "@/components/ui/checkpoint"`,
    usageCode: `<Checkpoint>
  <CheckpointIcon />
  <CheckpointLabel>Checkpoint · Before refactor</CheckpointLabel>
  <CheckpointTrigger onClick={restore}>Restore</CheckpointTrigger>
</Checkpoint>`,
    previewTitle: "Conversation Checkpoint",
    previewDescription:
      "Inline timeline anchor with tactile restore confirmation.",
    examples: [],
    props: [
      {
        name: "CheckpointTrigger.restoredLabel",
        type: "string",
        defaultValue: `"Restored"`,
        description: "Temporary confirmation text shown after clicking restore.",
      },
      {
        name: "CheckpointTrigger.restoredDuration",
        type: "number",
        defaultValue: "1600",
        description: "Duration in milliseconds for the restored checkmark state.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables entrance and trigger confirmation animations.",
      },
    ],
  },

  confirmation: {
    slug: "confirmation",
    title: "Confirmation",
    description:
      "Standalone human-in-the-loop approval prompt with bouncy entrance, command preview, Allow / Always allow / Deny controls, and animated status resolution.",
    spring: "bouncy",
    dependencies: ["lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/confirmation.json`,
    sourcePath: "src/components/ui/confirmation.tsx",
    usageImport: `import {
  Confirmation,
  ConfirmationAction,
  ConfirmationActions,
  ConfirmationCommand,
  ConfirmationDescription,
  ConfirmationHeader,
  ConfirmationStatus,
  ConfirmationTitle,
} from "@/components/ui/confirmation"`,
    usageCode: `<Confirmation state={state}>
  <ConfirmationHeader>
    <ConfirmationTitle>Allow command execution?</ConfirmationTitle>
    <ConfirmationDescription>Runs build &amp; registry verification.</ConfirmationDescription>
  </ConfirmationHeader>
  <ConfirmationCommand>pnpm check</ConfirmationCommand>
  <ConfirmationActions>
    <ConfirmationAction variant="outline" onClick={deny}>Deny</ConfirmationAction>
    <ConfirmationAction onClick={approve}>Allow</ConfirmationAction>
  </ConfirmationActions>
  <ConfirmationStatus />
</Confirmation>`,
    previewTitle: "Agent Confirmation",
    previewDescription:
      "Standalone decision surface transitioning smoothly from pending to approved or denied.",
    examples: [],
    props: [
      {
        name: "state",
        type: `"pending" | "approved" | "approved-always" | "denied"`,
        defaultValue: `"pending"`,
        description: "Controls surface tint, status icon morph, and action visibility.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables entrance bounce and state icon animations.",
      },
    ],
  },

  context: {
    slug: "context",
    title: "Context",
    description:
      "Compact circular context-window ring with spring progress arc, automatic warning/critical thresholds, and a frosted hover breakdown card.",
    spring: "gentle",
    dependencies: ["@base-ui/react", "motion"],
    registryUrl: `${REGISTRY_BASE}/context.json`,
    sourcePath: "src/components/ui/context.tsx",
    usageImport: `import {
  Context,
  ContextBreakdown,
  ContextContent,
  ContextFooter,
  ContextHeader,
  ContextTrigger,
} from "@/components/ui/context"`,
    usageCode: `<Context usedTokens={64200} maxTokens={200000} usage={usage} modelId="gemini-4-pro">
  <ContextTrigger />
  <ContextContent>
    <ContextHeader />
    <ContextBreakdown />
  </ContextContent>
</Context>`,
    previewTitle: "Context Window Indicator",
    previewDescription:
      "Spring-driven token gauge with droplet hover card breakdown.",
    examples: [],
    props: [
      {
        name: "usedTokens",
        type: "number",
        description: "Current number of tokens consumed in the session.",
      },
      {
        name: "maxTokens",
        type: "number",
        description: "Maximum context window capacity for the active model.",
      },
      {
        name: "usage",
        type: "ContextTokenUsage",
        description: "Optional breakdown of input, cached, reasoning, and output tokens.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables SVG ring spring, hover droplet, and pointer sheen.",
      },
    ],
  },

  "file-tree": {
    slug: "file-tree",
    title: "File Tree",
    description:
      "Hierarchical agent file-change tree with wrap-safe bouncy folder expansion, Velvet pointer sheen, git status codes (A/M/D), and line diff counts.",
    spring: "bouncy",
    dependencies: ["lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/file-tree.json`,
    sourcePath: "src/components/ui/file-tree.tsx",
    usageImport: `import {
  FileTree,
  FileTreeFile,
  FileTreeFolder,
} from "@/components/ui/file-tree"`,
    usageCode: `<FileTree defaultExpanded={["src"]} selectedPath={selected} onSelect={setSelected}>
  <FileTreeFolder path="src" name="src">
    <FileTreeFile path="src/motion.tsx" name="motion.tsx" status="modified" additions={24} deletions={4} />
  </FileTreeFolder>
</FileTree>`,
    previewTitle: "Agent File Tree",
    previewDescription:
      "Collapsible workspace diff tree with tactile row feedback.",
    examples: [],
    props: [
      {
        name: "defaultExpanded",
        type: "string[]",
        defaultValue: "[]",
        description: "Folder paths expanded on initial render.",
      },
      {
        name: "selectedPath",
        type: "string",
        description: "Controlled active file path.",
      },
      {
        name: "FileTreeFile.status",
        type: `"added" | "modified" | "deleted"`,
        description: "Optional git change badge rendered on the trailing edge.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables folder spring expansion and row liquid sheen.",
      },
    ],
  },

  "model-selector": {
    slug: "model-selector",
    title: "Model Selector",
    description:
      "GPT-style floating effort step-slider popover with draggable discrete stops, reset control, and a smoothly transitioning searchable model picker.",
    spring: "bouncy",
    dependencies: ["@base-ui/react", "lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/model-selector.json`,
    sourcePath: "src/components/ui/model-selector.tsx",
    usageImport: `import {
  ModelSelector,
  ModelSelectorContent,
  ModelSelectorGroup,
  ModelSelectorItem,
  ModelSelectorTrigger,
} from "@/components/ui/model-selector"`,
    usageCode: `<ModelSelector
  value={model}
  modelLabel="GPT-6.3 Astra"
  onValueChange={setModel}
  effort={effort}
  onEffortChange={setEffort}
>
  <ModelSelectorTrigger />
  <ModelSelectorContent searchable>
    <ModelSelectorGroup label="Models">
      <ModelSelectorItem value="gpt-6.3-astra" name="GPT-6.3 Astra" badge="New" />
    </ModelSelectorGroup>
  </ModelSelectorContent>
</ModelSelector>`,
    previewTitle: "Model & Effort Selector",
    previewDescription:
      "Floating discrete effort slider with integrated model switcher.",
    examples: [],
    props: [
      {
        name: "value / modelLabel / onValueChange",
        type: "string / React.ReactNode / (value: string) => void",
        description: "Controlled selected model id and display name.",
      },
      {
        name: "effort / defaultEffort / onEffortChange",
        type: `"instant" | "low" | "medium" | "high" | "xhigh" | "max"`,
        defaultValue: `"medium"`,
        description: "Discrete reasoning effort stop along the Progress-backed liquid slider.",
      },
      {
        name: "fastMode / onFastModeChange",
        type: "boolean / (fastMode: boolean) => void",
        defaultValue: "false",
        description: "Controls the top-left Fast Mode lightning toggle and trigger indicator.",
      },
      {
        name: "ModelSelectorContent.effortLevels",
        type: "ReasoningEffort[]",
        defaultValue: `["instant","low","medium","high","xhigh","max"]`,
        description: "Customizes the discrete steps shown on the effort slider.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables popover droplet, slider spring, and view transitions.",
      },
    ],
  },

  plan: {
    slug: "plan",
    title: "Plan",
    description:
      "Collapsible agent implementation plan card with streaming shimmer header, wrap-safe bouncy step expansion, live step statuses, and approval footer.",
    spring: "bouncy",
    dependencies: ["@base-ui/react", "lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/plan.json`,
    sourcePath: "src/components/ui/plan.tsx",
    usageImport: `import {
  Plan,
  PlanContent,
  PlanDescription,
  PlanFooter,
  PlanHeader,
  PlanStep,
  PlanTitle,
} from "@/components/ui/plan"`,
    usageCode: `<Plan defaultOpen isStreaming={isDrafting}>
  <PlanHeader>
    <PlanTitle>Implementation Plan</PlanTitle>
    <PlanDescription>2 of 4 steps completed</PlanDescription>
  </PlanHeader>
  <PlanContent>
    <PlanStep status="completed" title="Audit motion presets" />
    <PlanStep status="in-progress" title="Port AI Elements" />
  </PlanContent>
</Plan>`,
    previewTitle: "Agent Plan",
    previewDescription:
      "Collapsible roadmap with live step progression and approval controls.",
    examples: [],
    props: [
      {
        name: "isStreaming",
        type: "boolean",
        defaultValue: "false",
        description: "Applies TextShimmer to PlanTitle while the agent is drafting.",
      },
      {
        name: "completed / autoCollapse",
        type: "boolean / boolean",
        defaultValue: "false / true",
        description: "Automatically collapses the plan smoothly once all steps finish.",
      },
      {
        name: "PlanStep.status",
        type: `"pending" | "in-progress" | "completed" | "error"`,
        defaultValue: `"pending"`,
        description: "Controls step icon morphing, shimmer, and completion styling.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables header sheen, bouncy collapse, and status morphs.",
      },
    ],
  },

  queue: {
    slug: "queue",
    title: "Queue",
    description:
      "Collapsible queued-prompts and agent todo manager separating active/upcoming items from completed tasks with layout-animated spring reordering.",
    spring: "velvet",
    dependencies: ["@base-ui/react", "lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/queue.json`,
    sourcePath: "src/components/ui/queue.tsx",
    usageImport: `import {
  Queue,
  QueueItem,
  QueueItemContent,
  QueueItemIndicator,
  QueueList,
  QueueSection,
  QueueSectionContent,
  QueueSectionTrigger,
} from "@/components/ui/queue"`,
    usageCode: `<Queue>
  <QueueSection defaultOpen>
    <QueueSectionTrigger count={2}>Up next</QueueSectionTrigger>
    <QueueSectionContent>
      <QueueList>
        <QueueItem status="running">
          <QueueItemIndicator status="running" />
          <QueueItemContent>Rebuild registry manifests</QueueItemContent>
        </QueueItem>
      </QueueList>
    </QueueSectionContent>
  </QueueSection>
</Queue>`,
    previewTitle: "Prompt & Task Queue",
    previewDescription:
      "Animated pending/completed queue with promote and dismiss actions.",
    examples: [],
    props: [
      {
        name: "QueueSectionTrigger.count",
        type: "number",
        description: "Optional item counter pill rendered next to the section title.",
      },
      {
        name: "QueueItem.status",
        type: `"queued" | "running" | "completed"`,
        defaultValue: `"queued"`,
        description: "Visual status for queued, active, or finished entries.",
      },
      {
        name: "QueueSection.completed / autoCollapse",
        type: "boolean / boolean",
        defaultValue: "undefined / true",
        description: "Automatically collapses the section when completed becomes true and re-expands when new items arrive.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables section spring collapse and item layout animations.",
      },
    ],
  },

  "stack-trace": {
    slug: "stack-trace",
    title: "Stack Trace",
    description:
      "Structured JavaScript/TypeScript error trace parser highlighting user source frames, collapsing internal node_modules frames, and providing copy/jump hooks.",
    spring: "bouncy",
    dependencies: ["@base-ui/react", "lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/stack-trace.json`,
    sourcePath: "src/components/ui/stack-trace.tsx",
    usageImport: `import {
  StackTrace,
  StackTraceActions,
  StackTraceContent,
  StackTraceCopyButton,
  StackTraceError,
  StackTraceFrames,
  StackTraceHeader,
} from "@/components/ui/stack-trace"`,
    usageCode: `<StackTrace trace={errorStack} onFileClick={(file, line) => openEditor(file, line)}>
  <StackTraceHeader>
    <StackTraceError />
    <StackTraceActions>
      <StackTraceCopyButton />
    </StackTraceActions>
  </StackTraceHeader>
  <StackTraceContent>
    <StackTraceFrames />
  </StackTraceContent>
</StackTrace>`,
    previewTitle: "Error Stack Trace",
    previewDescription:
      "Parsed call frames separating application code from internal runtime frames.",
    examples: [],
    props: [
      {
        name: "trace",
        type: "string",
        description: "Raw multi-line error stack trace string to parse.",
      },
      {
        name: "variant",
        type: `"minimal" | "card"`,
        defaultValue: `"minimal"`,
        description: "Borderless modern Agent row (minimal) or boxed container (card).",
      },
      {
        name: "defaultShowInternal",
        type: "boolean",
        defaultValue: "false",
        description: "Whether internal node_modules / runtime frames start visible.",
      },
      {
        name: "onFileClick",
        type: "(file: string, line?: number, column?: number) => void",
        description: "Makes frame file paths clickable for opening in an editor.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables bouncy collapse, header sheen, and copy feedback.",
      },
    ],
  },

  subagent: {
    slug: "subagent",
    title: "Subagent",
    description:
      "Borderless nested subagent execution block displaying role, model badge, live running shimmer, elapsed duration, and a wrap-safe collapsible activity trace.",
    spring: "bouncy",
    dependencies: ["@base-ui/react", "lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/subagent.json`,
    sourcePath: "src/components/ui/subagent.tsx",
    usageImport: `import {
  Subagent,
  SubagentContent,
  SubagentSummary,
  SubagentTrigger,
} from "@/components/ui/subagent"`,
    usageCode: `<Subagent role="Codebase Researcher" model="flash" status="completed" durationMs={2400}>
  <SubagentTrigger task="Audit registry manifests" />
  <SubagentContent>
    <SubagentSummary>All 73 items verified with zero drift.</SubagentSummary>
  </SubagentContent>
</Subagent>`,
    previewTitle: "Subagent Execution",
    previewDescription:
      "Modern borderless subagent trace nesting tool calls and final summary.",
    examples: [],
    props: [
      {
        name: "role",
        type: "string",
        description: "Role name of the delegated subagent.",
      },
      {
        name: "model",
        type: "string",
        description: "Optional model tag rendered beside the role.",
      },
      {
        name: "status",
        type: `"running" | "completed" | "error"`,
        defaultValue: `"running"`,
        description: "Controls status icon morphing and shimmer state.",
      },
      {
        name: "autoCollapse / autoCollapseDelay",
        type: "boolean / number",
        defaultValue: "true / 700",
        description: "Automatically expands while running and collapses cleanly once completed.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables trigger sheen, shimmer, and bouncy collapse.",
      },
    ],
  },

  task: {
    slug: "task",
    title: "Task",
    description:
      "Borderless agent checklist with ghost liquid trigger, wrap-safe bouncy expansion, live running shimmer, and inline file reference pills.",
    spring: "bouncy",
    dependencies: ["@base-ui/react", "lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/task.json`,
    sourcePath: "src/components/ui/task.tsx",
    usageImport: `import {
  Task,
  TaskContent,
  TaskFile,
  TaskItem,
  TaskTrigger,
} from "@/components/ui/task"`,
    usageCode: `<Task status="in-progress" defaultOpen>
  <TaskTrigger progress="2/4">Migrating AI Elements...</TaskTrigger>
  <TaskContent>
    <TaskItem status="completed">
      <span>Updated</span>
      <TaskFile>motion.tsx</TaskFile>
    </TaskItem>
  </TaskContent>
</Task>`,
    previewTitle: "Agent Task List",
    previewDescription:
      "Borderless step-by-step progress list directly on the canvas.",
    examples: [],
    props: [
      {
        name: "status",
        type: `"pending" | "in-progress" | "completed" | "error"`,
        defaultValue: `"in-progress"`,
        description: "Aggregate status shown on TaskTrigger.",
      },
      {
        name: "TaskTrigger.progress",
        type: "React.ReactNode",
        description: "Optional compact progress ratio (e.g. 2/4).",
      },
      {
        name: "autoCollapse / autoCollapseDelay",
        type: "boolean / number",
        defaultValue: "true / 650",
        description: "Automatically expands when status enters in-progress and collapses once completed.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables trigger sheen, status morphs, and bouncy collapse.",
      },
    ],
  },

  terminal: {
    slug: "terminal",
    title: "Terminal",
    description:
      "Live streaming command-runner terminal with auto-scroll, top ProgressiveBlur feathering, exit-code status badge, and spring copy/clear controls.",
    spring: "micro",
    dependencies: ["lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/terminal.json`,
    sourcePath: "src/components/ui/terminal.tsx",
    usageImport: `import {
  Terminal,
  TerminalActions,
  TerminalClearButton,
  TerminalContent,
  TerminalCopyButton,
  TerminalHeader,
  TerminalStatus,
  TerminalTitle,
} from "@/components/ui/terminal"`,
    usageCode: `<Terminal command="pnpm check" output={logs} isStreaming={running} exitCode={exitCode}>
  <TerminalHeader>
    <TerminalTitle />
    <TerminalActions>
      <TerminalStatus />
      <TerminalCopyButton />
    </TerminalActions>
  </TerminalHeader>
  <TerminalContent />
</Terminal>`,
    previewTitle: "Streaming Terminal",
    previewDescription:
      "Auto-sticking command output console with ProgressiveBlur edge and exit badge.",
    examples: [],
    props: [
      {
        name: "output",
        type: "string",
        description: "Raw stdout/stderr output string.",
      },
      {
        name: "command",
        type: "string",
        description: "Command string shown in TerminalTitle.",
      },
      {
        name: "isStreaming",
        type: "boolean",
        defaultValue: "false",
        description: "Shows live spinner, title shimmer, auto-scroll, and trailing cursor.",
      },
      {
        name: "exitCode",
        type: "number",
        description: "Optional process exit code rendered in TerminalStatus.",
      },
      {
        name: "collapsible / autoCollapse",
        type: "boolean / boolean",
        defaultValue: "true / true",
        description: "Automatically opens while streaming and folds into the header once finished.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables spinner, shimmer, cursor pulse, and copy micro-spring.",
      },
    ],
  },

  "test-results": {
    slug: "test-results",
    title: "Test Results",
    description:
      "Borderless test suite diagnostic view with pass/fail counts, collapsible suites, and inline failure details.",
    spring: "bouncy",
    dependencies: ["@base-ui/react", "lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/test-results.json`,
    sourcePath: "src/components/ui/test-results.tsx",
    usageImport: `import {
  TestCase,
  TestResults,
  TestResultsContent,
  TestResultsHeader,
  TestSuite,
} from "@/components/ui/test-results"`,
    usageCode: `<TestResults summary={{ passed: 12, failed: 1, durationMs: 420 }}>
  <TestResultsHeader />
  <TestResultsContent>
    <TestSuite name="motion.test.ts" status="passed">
      <TestCase name="scales spring by timeScale" status="passed" durationMs={12} />
    </TestSuite>
  </TestResultsContent>
</TestResults>`,
    previewTitle: "Test Results",
    previewDescription:
      "Compact pass/fail header with expandable test suites and error diagnostics.",
    examples: [],
    props: [
      {
        name: "summary",
        type: "{ passed: number; failed: number; skipped?: number; durationMs?: number }",
        description: "Aggregate counts and runtime displayed in TestResultsHeader.",
      },
      {
        name: "isRunning",
        type: "boolean",
        defaultValue: "false",
        description: "Displays live spinner and running shimmer on the summary header.",
      },
      {
        name: "open / defaultOpen / onOpenChange",
        type: "boolean / boolean / (open: boolean) => void",
        defaultValue: "undefined / true / undefined",
        description: "Controls collapsing the entire test results body from TestResultsHeader.",
      },
      {
        name: "autoCollapse / autoCollapseDelay",
        type: "boolean / number",
        defaultValue: "true / 750",
        description: "Automatically expands while running and collapses once all tests pass (stays open when failures exist).",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables suite sheen and bouncy collapse.",
      },
    ],
  },
}
