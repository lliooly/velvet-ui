"use client"

import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
  CodeBlockWrapButton,
} from "@/components/ui/code-block"

const SAMPLE_CODE = `import { streamText } from "ai"
import { openai } from "@ai-sdk/openai"

export async function POST(req: Request) {
  const { messages } = await req.json()

  const result = streamText({
    model: openai("gpt-4.1"),
    system: "You are a concise, accurate engineering assistant.",
    messages,
  })

  return result.toUIMessageStreamResponse()
}`

export function CodeBlockDemo() {
  return (
    <div className="w-full max-w-lg">
      <CodeBlock code={SAMPLE_CODE} language="ts" collapsible>
        <CodeBlockHeader>
          <CodeBlockTitle showIcon>app/api/chat/route.ts</CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockWrapButton />
            <CodeBlockCopyButton copyLabel="Copy" copiedLabel="Copied" />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent showLineNumbers collapsedHeight={170} />
      </CodeBlock>
    </div>
  )
}
