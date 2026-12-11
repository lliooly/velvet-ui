"use client"

import * as React from "react"
import { Code2Icon, EyeIcon } from "lucide-react"

import { type VelvetSpringName } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { CodeBlock } from "@/components/docs/code-block"
import { MotionLab } from "@/components/playground/motion-lab"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

export interface ComponentPreviewProps {
  title: string
  description?: string
  spring?: VelvetSpringName
  code: string
  filename?: string
  children: React.ReactNode
  className?: string
}

export function ComponentPreview({
  title,
  description,
  spring = "gentle",
  code,
  filename,
  children,
  className,
}: ComponentPreviewProps) {
  const [tab, setTab] = React.useState<"preview" | "code">("preview")

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {/* Preview / Code switcher using Velvet ToggleGroup */}
      <div className="flex items-center justify-between gap-2">
        <ToggleGroup
          value={[tab]}
          onValueChange={(values) => {
            if (values.length > 0) {
              setTab(values[0] as "preview" | "code")
            }
          }}
          variant="outline"
          size="sm"
          spacing={0}
          aria-label={`${title} view`}
        >
          <ToggleGroupItem value="preview" className="h-8 gap-1.5 px-3 text-xs">
            <EyeIcon className="size-3.5" />
            Preview
          </ToggleGroupItem>
          <ToggleGroupItem value="code" className="h-8 gap-1.5 px-3 text-xs">
            <Code2Icon className="size-3.5" />
            Code
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      {/* Panel */}
      {tab === "preview" ? (
        <MotionLab title={title} description={description} spring={spring}>
          {children}
        </MotionLab>
      ) : (
        <CodeBlock
          code={code}
          language="tsx"
          filename={
            filename ?? `${title.toLowerCase().replace(/\s+/g, "-")}-demo.tsx`
          }
          showLineNumbers
        />
      )}
    </div>
  )
}
