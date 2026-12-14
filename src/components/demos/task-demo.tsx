"use client"

import * as React from "react"
import { PlayIcon, RotateCcwIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Task,
  TaskContent,
  TaskFile,
  TaskItem,
  TaskTrigger,
  type TaskStatus,
} from "@/components/ui/task"

export function TaskDemo() {
  const [step, setStep] = React.useState(2)

  const itemStatus = (idx: number): TaskStatus => {
    if (idx < step) return "completed"
    if (idx === step) return "in-progress"
    return "pending"
  }

  const aggregateStatus: TaskStatus =
    step >= 4 ? "completed" : "in-progress"

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="flex justify-end gap-1.5">
        <Button
          variant="outline"
          size="xs"
          onClick={() => setStep((prev) => (prev >= 4 ? 0 : prev + 1))}
        >
          {step >= 4 ? (
            <>
              <RotateCcwIcon data-icon="inline-start" />
              Replay
            </>
          ) : (
            <>
              <PlayIcon data-icon="inline-start" />
              Next step
            </>
          )}
        </Button>
      </div>

      <Task status={aggregateStatus} defaultOpen>
        <TaskTrigger progress={`${Math.min(step, 4)}/4`}>
          {aggregateStatus === "completed"
            ? "Migrated AI Elements suite"
            : "Migrating AI Elements suite..."}
        </TaskTrigger>
        <TaskContent>
          <TaskItem status={itemStatus(0)}>
            <span>Inspected spring presets in</span>
            <TaskFile>motion.tsx</TaskFile>
          </TaskItem>
          <TaskItem status={itemStatus(1)}>
            <span>Updated sidebar navigation in</span>
            <TaskFile>docs-nav.ts</TaskFile>
          </TaskItem>
          <TaskItem status={itemStatus(2)}>
            <span>Calibrating wrap-safe disclosure animations</span>
          </TaskItem>
          <TaskItem status={itemStatus(3)}>
            <span>Verifying registry zero-drift build</span>
          </TaskItem>
        </TaskContent>
      </Task>
    </div>
  )
}
