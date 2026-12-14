"use client"

import * as React from "react"
import { CheckIcon, PlayIcon, RotateCcwIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Plan,
  PlanContent,
  PlanDescription,
  PlanFooter,
  PlanHeader,
  PlanTitle,
} from "@/components/ui/plan"
import {
  Task,
  TaskContent,
  TaskFile,
  TaskItem,
  TaskTrigger,
  type TaskStatus,
} from "@/components/ui/task"

const PLAN_TASKS = [
  {
    title: "Calibrate global motion presets",
    items: [
      { label: "Added bouncy spring & VelvetSpringCollapse in", file: "motion.tsx" },
    ],
  },
  {
    title: "Split AI Elements navigation",
    items: [
      { label: "Separated AI Elements group in", file: "docs-nav.ts" },
    ],
  },
  {
    title: "Wire composable Agent hierarchy",
    items: [
      { label: "Nested Task nodes under Plan and Confirmation under", file: "tool-call.tsx" },
    ],
  },
  {
    title: "Rebuild registry & run verification",
    items: [
      { label: "Validated zero drift across", file: "registry.json" },
    ],
  },
]

export function PlanDemo() {
  const [activeIndex, setActiveIndex] = React.useState(2)
  const [approved, setApproved] = React.useState(false)

  const getStatus = (idx: number): TaskStatus => {
    if (idx < activeIndex) return "completed"
    if (idx === activeIndex) return "in-progress"
    return "pending"
  }

  const isCompleted = activeIndex >= PLAN_TASKS.length

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      {isCompleted ? (
        <div className="flex justify-end">
          <Button
            variant="ghost"
            size="xs"
            onClick={() => {
              setActiveIndex(0)
              setApproved(false)
            }}
          >
            <RotateCcwIcon data-icon="inline-start" />
            Replay plan
          </Button>
        </div>
      ) : null}

      <Plan
        defaultOpen
        isStreaming={!isCompleted}
        completed={isCompleted}
        autoCollapse
      >
        <PlanHeader>
          <PlanTitle>AI Elements Stage 2 Implementation Plan</PlanTitle>
          <PlanDescription>
            {Math.min(activeIndex, PLAN_TASKS.length)} of {PLAN_TASKS.length}{" "}
            tasks completed
          </PlanDescription>
        </PlanHeader>

        <PlanContent className="gap-1">
          {PLAN_TASKS.map((task, idx) => {
            const status = getStatus(idx)
            return (
              <Task
                key={task.title}
                status={status}
                defaultOpen={status === "in-progress"}
              >
                <TaskTrigger>{task.title}</TaskTrigger>
                <TaskContent>
                  {task.items.map((item) => (
                    <TaskItem key={item.file} status={status}>
                      <span>{item.label}</span>
                      <TaskFile>{item.file}</TaskFile>
                    </TaskItem>
                  ))}
                </TaskContent>
              </Task>
            )
          })}
        </PlanContent>

        <PlanFooter>
          <span className="text-muted-foreground">
            {approved ? "Plan approved · running tasks" : "Ready for review"}
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              variant="ghost"
              size="xs"
              onClick={() => {
                setActiveIndex(0)
                setApproved(false)
              }}
            >
              <RotateCcwIcon data-icon="inline-start" />
              Reset
            </Button>
            <Button
              variant="default"
              size="xs"
              onClick={() => {
                setApproved(true)
                setActiveIndex((prev) =>
                  prev >= PLAN_TASKS.length ? PLAN_TASKS.length : prev + 1
                )
              }}
            >
              {isCompleted ? (
                <>
                  <CheckIcon data-icon="inline-start" />
                  Completed
                </>
              ) : (
                <>
                  <PlayIcon data-icon="inline-start" />
                  {approved ? "Complete task" : "Approve & run"}
                </>
              )}
            </Button>
          </div>
        </PlanFooter>
      </Plan>
    </div>
  )
}
