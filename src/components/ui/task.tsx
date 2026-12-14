"use client"

import * as React from "react"
import {
  CheckCircle2Icon,
  ChevronDownIcon,
  CircleIcon,
  FileCode2Icon,
  XCircleIcon,
} from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import {
  useLiquidInteraction,
  useVelvetAutoCollapse,
  useVelvetMotion,
  useVelvetSpring,
  VelvetSpringCollapse,
} from "@/lib/motion"
import { cn } from "@/lib/utils"
import { Collapsible, CollapsibleTrigger } from "@/components/ui/collapsible"
import { TextShimmer } from "@/components/ui/shimmer"
import { Spinner } from "@/components/ui/spinner"

export type TaskStatus = "pending" | "in-progress" | "completed" | "error"

interface TaskContextValue {
  open: boolean
  status: TaskStatus
  disableMotion: boolean
}

const TaskContext = React.createContext<TaskContextValue>({
  open: true,
  status: "pending",
  disableMotion: false,
})

export function useTask() {
  return React.useContext(TaskContext)
}

export interface TaskProps extends React.ComponentProps<"div"> {
  /** Aggregate status of the task group */
  status?: TaskStatus
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Automatically opens when status enters in-progress and collapses when completed */
  autoCollapse?: boolean
  /** Delay in ms before auto-collapsing after completion */
  autoCollapseDelay?: number
  disableMotion?: boolean
}

function Task({
  status = "in-progress",
  open: controlledOpen,
  defaultOpen = true,
  onOpenChange,
  autoCollapse = true,
  autoCollapseDelay = 650,
  disableMotion = false,
  className,
  children,
  ...props
}: TaskProps) {
  const { open: resolvedOpen, setOpen: handleOpenChange } =
    useVelvetAutoCollapse({
      enabled: autoCollapse,
      active: status === "in-progress",
      completed: status === "completed",
      delay: autoCollapseDelay,
      open: controlledOpen,
      defaultOpen,
      onOpenChange,
    })

  const ctx = React.useMemo<TaskContextValue>(
    () => ({ open: resolvedOpen, status, disableMotion }),
    [resolvedOpen, status, disableMotion]
  )

  return (
    <TaskContext.Provider value={ctx}>
      <div
        data-slot="task"
        data-status={status}
        data-open={resolvedOpen ? "true" : "false"}
        className={cn("w-full min-w-0", className)}
        {...props}
      >
        <Collapsible
          open={resolvedOpen}
          onOpenChange={handleOpenChange}
          disableMotion={disableMotion}
        >
          {children}
        </Collapsible>
      </div>
    </TaskContext.Provider>
  )
}

function TaskStatusGlyph({
  status,
  disableMotion,
}: {
  status: TaskStatus
  disableMotion: boolean
}) {
  const { disabled: globalDisabled } = useVelvetMotion()
  const snappy = useVelvetSpring("snappy")
  const isStatic = disableMotion || globalDisabled

  const icon = (() => {
    switch (status) {
      case "completed":
        return (
          <CheckCircle2Icon className="size-3.5 text-emerald-600 dark:text-emerald-400" />
        )
      case "in-progress":
        return (
          <Spinner
            disableMotion={disableMotion}
            className="size-3.5 text-primary"
          />
        )
      case "error":
        return <XCircleIcon className="size-3.5 text-destructive" />
      case "pending":
      default:
        return <CircleIcon className="size-3.5 text-muted-foreground/55" />
    }
  })()

  if (isStatic) {
    return (
      <span className="inline-flex size-4 shrink-0 items-center justify-center">
        {icon}
      </span>
    )
  }

  return (
    <span className="inline-flex size-4 shrink-0 items-center justify-center">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={status}
          initial={{ opacity: 0, scale: 0.55 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.55 }}
          transition={snappy}
          className="inline-flex items-center justify-center"
        >
          {icon}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

export interface TaskTriggerProps
  extends React.ComponentProps<typeof CollapsibleTrigger> {
  /** Optional trailing progress text (e.g. "2/4") */
  progress?: React.ReactNode
}

function TaskTrigger({
  progress,
  className,
  children,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  ...props
}: TaskTriggerProps) {
  const { open, status, disableMotion } = useTask()

  const liquid = useLiquidInteraction({
    disabled: disableMotion,
    pressScale: 1.028,
    maxDrag: 5,
    dragFactor: 0.14,
    sheenSize: 110,
    sheenOpacity: 0.18,
  })

  const motionRender = React.useMemo(() => {
    if (props.render) return props.render
    if (liquid.isStatic) return undefined
    return <motion.button style={liquid.motionStyle} />
  }, [props.render, liquid.isStatic, liquid.motionStyle])

  return (
    <CollapsibleTrigger
      data-slot="task-trigger"
      render={motionRender}
      onPointerEnter={(e) => {
        liquid.handlers.onPointerEnter(e)
        onPointerEnter?.(e)
      }}
      onPointerMove={(e) => {
        liquid.handlers.onPointerMove(e)
        onPointerMove?.(e)
      }}
      onPointerLeave={(e) => {
        liquid.handlers.onPointerLeave()
        onPointerLeave?.(e)
      }}
      onPointerDown={(e) => {
        liquid.handlers.onPointerDown(e)
        onPointerDown?.(e)
      }}
      className={cn(
        "relative inline-flex max-w-full cursor-pointer items-center gap-2 overflow-hidden rounded-full px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors select-none hover:bg-muted/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 dark:hover:bg-muted/50",
        className
      )}
      {...props}
    >
      {liquid.isActive && !props.render ? (
        <motion.span
          aria-hidden="true"
          style={liquid.sheenStyle}
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
        />
      ) : null}

      <span className="relative z-10 inline-flex min-w-0 items-center gap-2">
        <TaskStatusGlyph status={status} disableMotion={disableMotion} />
        <span className="truncate">
          {status === "in-progress" ? (
            <TextShimmer
              disableMotion={disableMotion}
              className="text-xs font-medium"
            >
              {children}
            </TextShimmer>
          ) : (
            children
          )}
        </span>
        {progress ? (
          <span className="font-mono text-[11px] text-muted-foreground/75 tabular-nums">
            {progress}
          </span>
        ) : null}
        <ChevronDownIcon
          className={cn(
            "size-3.5 shrink-0 opacity-70 transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </span>
    </CollapsibleTrigger>
  )
}

function TaskContent({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const { open, disableMotion } = useTask()

  return (
    <VelvetSpringCollapse open={open} spring="bouncy" disableMotion={disableMotion}>
      <div className="pt-1 pb-1">
        <div
          data-slot="task-content"
          className={cn(
            "ml-[17.5px] flex flex-col gap-1.5 border-l border-border/75 py-0.5 pl-4",
            className
          )}
          {...props}
        >
          {children}
        </div>
      </div>
    </VelvetSpringCollapse>
  )
}

export interface TaskItemProps extends React.ComponentProps<"div"> {
  status?: TaskStatus
}

function TaskItem({
  status = "completed",
  className,
  children,
  ...props
}: TaskItemProps) {
  const { disableMotion } = useTask()

  return (
    <div
      data-slot="task-item"
      data-status={status}
      className={cn(
        "flex items-center gap-2 py-0.5 text-xs text-muted-foreground",
        status === "in-progress" && "text-foreground",
        className
      )}
      {...props}
    >
      <TaskStatusGlyph status={status} disableMotion={disableMotion} />
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
        {status === "in-progress" && typeof children === "string" ? (
          <TextShimmer disableMotion={disableMotion} className="text-xs">
            {children}
          </TextShimmer>
        ) : (
          children
        )}
      </div>
    </div>
  )
}

function TaskFile({
  icon,
  className,
  children,
  ...props
}: React.ComponentProps<"span"> & { icon?: React.ReactNode }) {
  return (
    <span
      data-slot="task-file"
      className={cn(
        "inline-flex items-center gap-1 rounded-md border border-border/70 bg-muted/55 px-1.5 py-0.5 font-mono text-[11px] text-foreground/90",
        className
      )}
      {...props}
    >
      <span className="inline-flex shrink-0 items-center text-muted-foreground [&>svg]:size-3">
        {icon ?? <FileCode2Icon />}
      </span>
      <span className="truncate">{children}</span>
    </span>
  )
}

export { Task, TaskContent, TaskFile, TaskItem, TaskTrigger }
