"use client"

import * as React from "react"
import {
  CheckCircle2Icon,
  ChevronDownIcon,
  CircleIcon,
  ListChecksIcon,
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

export type PlanStepStatus = "pending" | "in-progress" | "completed" | "error"

interface PlanContextValue {
  open: boolean
  isStreaming: boolean
  disableMotion: boolean
}

const PlanContext = React.createContext<PlanContextValue>({
  open: true,
  isStreaming: false,
  disableMotion: false,
})

export function usePlan() {
  return React.useContext(PlanContext)
}

export interface PlanProps extends React.ComponentProps<"div"> {
  /** Controlled expanded state */
  open?: boolean
  /** Initial expanded state (defaults to true) */
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Applies subtle shimmer to the plan title while the agent is drafting */
  isStreaming?: boolean
  /** Marks all plan steps as finished; triggers autoCollapse when enabled */
  completed?: boolean
  /** Automatically collapses the plan once completed becomes true */
  autoCollapse?: boolean
  /** Delay in ms before auto-collapsing after completion */
  autoCollapseDelay?: number
  disableMotion?: boolean
}

function Plan({
  open: controlledOpen,
  defaultOpen = true,
  onOpenChange,
  isStreaming = false,
  completed = false,
  autoCollapse = true,
  autoCollapseDelay = 650,
  disableMotion = false,
  className,
  children,
  ...props
}: PlanProps) {
  const { open: resolvedOpen, setOpen: handleOpenChange } =
    useVelvetAutoCollapse({
      enabled: autoCollapse,
      active: isStreaming,
      completed,
      reopenOnReset: true,
      delay: autoCollapseDelay,
      open: controlledOpen,
      defaultOpen,
      onOpenChange,
    })

  const ctx = React.useMemo<PlanContextValue>(
    () => ({ open: resolvedOpen, isStreaming, disableMotion }),
    [resolvedOpen, isStreaming, disableMotion]
  )

  return (
    <PlanContext.Provider value={ctx}>
      <div
        data-slot="plan"
        data-open={resolvedOpen ? "true" : "false"}
        data-streaming={isStreaming ? "true" : "false"}
        data-completed={completed ? "true" : "false"}
        className={cn(
          "flex w-full min-w-0 flex-col overflow-hidden rounded-3xl border border-border/80 bg-card/90 text-sm shadow-[0_8px_28px_-14px_rgba(0,0,0,0.12)] backdrop-blur-md dark:border-border/85 dark:bg-card/85",
          className
        )}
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
    </PlanContext.Provider>
  )
}

function PlanHeader({
  className,
  children,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  ...props
}: React.ComponentProps<typeof CollapsibleTrigger>) {
  const { open, disableMotion } = usePlan()

  const liquid = useLiquidInteraction({
    disabled: disableMotion,
    pressScale: 1.008,
    maxDrag: 3,
    dragFactor: 0.1,
    sheenSize: 220,
    sheenOpacity: 0.14,
  })

  const motionRender = React.useMemo(() => {
    if (props.render) return props.render
    if (liquid.isStatic) return undefined
    return <motion.button style={liquid.motionStyle} />
  }, [props.render, liquid.isStatic, liquid.motionStyle])

  return (
    <CollapsibleTrigger
      data-slot="plan-header"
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
        "relative flex w-full cursor-pointer items-center justify-between gap-3 overflow-hidden px-4 py-3 text-left transition-colors select-none hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-inset",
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

      <div className="relative z-10 flex min-w-0 flex-1 items-start gap-2.5">
        <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-lg bg-muted/80 text-muted-foreground">
          <ListChecksIcon className="size-3.5" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">{children}</div>
      </div>

      <ChevronDownIcon
        className={cn(
          "relative z-10 size-4 shrink-0 text-muted-foreground transition-transform duration-200",
          open && "rotate-180"
        )}
      />
    </CollapsibleTrigger>
  )
}

function PlanTitle({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const { isStreaming, disableMotion } = usePlan()

  return (
    <div
      data-slot="plan-title"
      className={cn(
        "flex items-center gap-2 text-xs font-semibold text-foreground",
        className
      )}
      {...props}
    >
      {isStreaming ? (
        <TextShimmer
          disableMotion={disableMotion}
          className="text-xs font-semibold"
        >
          {children}
        </TextShimmer>
      ) : (
        children
      )}
    </div>
  )
}

function PlanDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="plan-description"
      className={cn("text-xs text-muted-foreground", className)}
      {...props}
    />
  )
}

function PlanContent({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const { open, disableMotion } = usePlan()

  return (
    <VelvetSpringCollapse open={open} spring="bouncy" disableMotion={disableMotion}>
      <div
        data-slot="plan-content"
        className={cn(
          "flex flex-col gap-1.5 border-t border-border/60 px-4 py-3 text-xs",
          className
        )}
        {...props}
      >
        {children}
      </div>
    </VelvetSpringCollapse>
  )
}

export interface PlanStepProps
  extends Omit<React.ComponentProps<"div">, "title"> {
  status?: PlanStepStatus
  title: React.ReactNode
  description?: React.ReactNode
}

function PlanStep({
  status = "pending",
  title,
  description,
  className,
  ...props
}: PlanStepProps) {
  const { disableMotion } = usePlan()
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

  return (
    <div
      data-slot="plan-step"
      data-status={status}
      className={cn("flex items-start gap-2.5 py-0.5", className)}
      {...props}
    >
      <span className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center">
        {isStatic ? (
          icon
        ) : (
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
        )}
      </span>

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span
          className={cn(
            "text-xs leading-snug font-medium",
            status === "completed"
              ? "text-muted-foreground line-through decoration-muted-foreground/45"
              : "text-foreground"
          )}
        >
          {status === "in-progress" ? (
            <TextShimmer
              disableMotion={disableMotion}
              className="text-xs font-medium"
            >
              {title}
            </TextShimmer>
          ) : (
            title
          )}
        </span>
        {description ? (
          <span className="text-[11.5px] leading-relaxed text-muted-foreground">
            {description}
          </span>
        ) : null}
      </div>
    </div>
  )
}

function PlanFooter({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const { open, disableMotion } = usePlan()

  return (
    <VelvetSpringCollapse open={open} spring="bouncy" disableMotion={disableMotion}>
      <div
        data-slot="plan-footer"
        className={cn(
          "flex flex-wrap items-center justify-between gap-2 border-t border-border/60 bg-muted/25 px-4 py-2.5 text-xs",
          className
        )}
        {...props}
      >
        {children}
      </div>
    </VelvetSpringCollapse>
  )
}

export {
  Plan,
  PlanContent,
  PlanDescription,
  PlanFooter,
  PlanHeader,
  PlanStep,
  PlanTitle,
}
