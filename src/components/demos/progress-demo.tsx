"use client"

import * as React from "react"
import { ShuffleIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress"

export function ProgressDemo() {
  const [progress, setProgress] = React.useState<number | null>(62)

  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <Progress value={progress}>
        <ProgressLabel>
          {progress === null ? "Syncing..." : "Upload progress"}
        </ProgressLabel>
        <ProgressValue />
      </Progress>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {[15, 45, 80, 100].map((v) => (
          <Button
            key={v}
            size="xs"
            variant={progress === v ? "default" : "outline"}
            onClick={() => setProgress(v)}
          >
            {v}%
          </Button>
        ))}
        <Button
          size="xs"
          variant="outline"
          onClick={() => setProgress(Math.floor(Math.random() * 101))}
        >
          <ShuffleIcon data-icon="inline-start" />
          Random
        </Button>
        <Button
          size="xs"
          variant={progress === null ? "default" : "outline"}
          onClick={() => setProgress((prev) => (prev === null ? 62 : null))}
        >
          Indeterminate
        </Button>
      </div>
    </div>
  )
}
