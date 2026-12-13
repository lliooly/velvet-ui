"use client"

import * as React from "react"
import { Code2Icon, EyeIcon } from "lucide-react"

import { useSiteTranslations } from "@/data/site-i18n"
import { type VelvetSpringName } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { CodeBlock } from "@/components/docs/code-block"
import { MotionLab } from "@/components/playground/motion-lab"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export interface ComponentPreviewProps {
  title: string
  description?: string
  spring?: VelvetSpringName
  fullBleed?: boolean
  code: string
  highlightedCode?: string
  filename?: string
  children: React.ReactNode
  className?: string
}

export function ComponentPreview({
  title,
  description,
  spring = "gentle",
  fullBleed = false,
  code,
  highlightedCode,
  filename,
  children,
  className,
}: ComponentPreviewProps) {
  const tChrome = useSiteTranslations("docsChrome")

  return (
    <Tabs defaultValue="preview" className={cn("w-full gap-3", className)}>
      <TabsList className="h-9">
        <TabsTrigger value="preview" className="gap-1.5 px-3 text-xs">
          <EyeIcon className="size-3.5" />
          {tChrome("preview")}
        </TabsTrigger>
        <TabsTrigger value="code" className="gap-1.5 px-3 text-xs">
          <Code2Icon className="size-3.5" />
          {tChrome("code")}
        </TabsTrigger>
      </TabsList>

      <TabsContent value="preview">
        <MotionLab
          title={title}
          description={description}
          spring={spring}
          fullBleed={fullBleed}
        >
          {children}
        </MotionLab>
      </TabsContent>

      <TabsContent value="code">
        <CodeBlock
          code={code}
          highlightedHtml={highlightedCode}
          language="tsx"
          filename={
            filename ?? `${title.toLowerCase().replace(/\s+/g, "-")}-demo.tsx`
          }
          showLineNumbers
          collapsible
        />
      </TabsContent>
    </Tabs>
  )
}
