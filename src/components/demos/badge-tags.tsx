"use client"

import * as React from "react"
import { PlusIcon, XIcon } from "lucide-react"
import { AnimatePresence } from "motion/react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

export function BadgeTagsDemo() {
  const [tags, setTags] = React.useState([
    "Production",
    "API v2",
    "Billing",
    "Security",
  ])
  const [count, setCount] = React.useState(1)

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4">
      <div className="flex min-h-7 flex-wrap items-center justify-center gap-1.5">
        <AnimatePresence mode="popLayout">
          {tags.map((tag) => (
            <Badge
              key={tag}
              variant="secondary"
              onClick={() => setTags((prev) => prev.filter((t) => t !== tag))}
              className="cursor-pointer pr-1.5"
            >
              {tag}
              <XIcon data-icon="inline-end" />
            </Badge>
          ))}
        </AnimatePresence>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button
          size="xs"
          variant="outline"
          onClick={() => {
            setTags((prev) => [`New ${count}`, ...prev])
            setCount((c) => c + 1)
          }}
        >
          <PlusIcon data-icon="inline-start" />
          Insert at start
        </Button>
        <Button
          size="xs"
          variant="outline"
          onClick={() => {
            setTags((prev) => [...prev, `Tag ${count}`])
            setCount((c) => c + 1)
          }}
        >
          <PlusIcon data-icon="inline-start" />
          Append
        </Button>
      </div>
    </div>
  )
}
