"use client"

import * as React from "react"
import { Code2Icon, EyeIcon } from "lucide-react"
import { motion } from "motion/react"

import { velvetSprings, type VelvetSpringName } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { CodeBlock } from "@/components/docs/code-block"
import { MotionLab } from "@/components/playground/motion-lab"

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
  const tabId = React.useId()

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {/* Preview / Code tab bar */}
      <div className="flex items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label={`${title} view`}
          className="inline-flex items-center rounded-lg border border-border bg-muted/40 p-0.5"
        >
          {(
            [
              { id: "preview", label: "Preview", icon: EyeIcon },
              { id: "code", label: "Code", icon: Code2Icon },
            ] as const
          ).map((item) => {
            const active = tab === item.id
            const Icon = item.icon
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={cn(
                  "relative inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {active ? (
                  <motion.span
                    layoutId={`preview-tab-${tabId}`}
                    transition={velvetSprings.snappy}
                    className="absolute inset-0 rounded-md bg-background shadow-2xs ring-1 ring-border/70"
                  />
                ) : null}
                <Icon className="relative z-10 size-3.5" />
                <span className="relative z-10">{item.label}</span>
              </button>
            )
          })}
        </div>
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
          filename={filename ?? `${title.toLowerCase().replace(/\s+/g, "-")}-demo.tsx`}
          showLineNumbers
        />
      )}
    </div>
  )
}
