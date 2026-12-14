"use client"

import * as React from "react"
import {
  BotIcon,
  CheckCircle2Icon,
  ChevronDownIcon,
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

export type SubagentStatus = "running" | "completed" | "error"

interface SubagentContextValue {
  open: boolean
  role: string
  model?: string
  status: SubagentStatus
  durationMs?: number
  disableMotion: boolean
}

const SubagentContext = React.createContext<SubagentContextValue>({
  open: false,
  role: "Subagent",
  model: undefined,
  status: "running",
  durationMs: undefined,
  disableMotion: false,
})

export function useSubagent() {
  return React.useContext(SubagentContext)
}

function formatMs(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)}ms`
  return `${(ms / 1000).toFixed(1)}s`
}

export interface SubagentProps extends React.ComponentProps<"div"> {
  /** Role or title of the delegated subagent (e.g. "Codebase Researcher") */
  role: string
  /** Optional model identifier powering this subagent */
  model?: string
  status?: SubagentStatus
  durationMs?: number
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Automatically opens when status enters running and collapses once completed */
  autoCollapse?: boolean
  /** Delay in ms before auto-collapsing after completion */
  autoCollapseDelay?: number
  disableMotion?: boolean
}

function Subagent({
  role,
  model,
  status = "running",
  durationMs,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  autoCollapse = true,
  autoCollapseDelay = 700,
  disableMotion = false,
  className,
  children,
  ...props
}: SubagentProps) {
  const { open: resolvedOpen, setOpen: handleOpenChange } =
    useVelvetAutoCollapse({
      enabled: autoCollapse,
      active: status === "running",
      completed: status === "completed",
      delay: autoCollapseDelay,
      open: controlledOpen,
      defaultOpen,
      onOpenChange,
    })

  const ctx = React.useMemo<SubagentContextValue>(
    () => ({
      open: resolvedOpen,
      role,
      model,
      status,
      durationMs,
      disableMotion,
    }),
    [resolvedOpen, role, model, status, durationMs, disableMotion]
  )

  return (
    <SubagentContext.Provider value={ctx}>
      <div
        data-slot="subagent"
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
    </SubagentContext.Provider>
  )
}

export interface SubagentTriggerProps
  extends React.ComponentProps<typeof CollapsibleTrigger> {
  /** Optional short task description shown beside the role */
  task?: React.ReactNode
  icon?: React.ReactNode
}

function SubagentTrigger({
  task,
  icon,
  className,
  children,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  ...props
}: SubagentTriggerProps) {
  const { open, role, model, status, durationMs, disableMotion } = useSubagent()
  const { disabled: globalDisabled } = useVelvetMotion()
  const snappy = useVelvetSpring("snappy")
  const isStatic = disableMotion || globalDisabled

  const liquid = useLiquidInteraction({
    disabled: disableMotion,
    pressScale: 1.022,
    maxDrag: 4.5,
    dragFactor: 0.13,
    sheenSize: 130,
    sheenOpacity: 0.17,
  })

  const motionRender = React.useMemo(() => {
    if (props.render) return props.render
    if (liquid.isStatic) return undefined
    return <motion.button style={liquid.motionStyle} />
  }, [props.render, liquid.isStatic, liquid.motionStyle])

  const statusIcon =
    status === "running" ? (
      <Spinner
        disableMotion={disableMotion}
        className="size-3.5 text-primary"
      />
    ) : status === "error" ? (
      <XCircleIcon className="size-3.5 text-destructive" />
    ) : (
      <CheckCircle2Icon className="size-3.5 text-emerald-600 dark:text-emerald-400" />
    )

  return (
    <CollapsibleTrigger
      data-slot="subagent-trigger"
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
        <span className="inline-flex size-4 shrink-0 items-center justify-center">
          {isStatic ? (
            icon ?? statusIcon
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
                {icon ?? statusIcon}
              </motion.span>
            </AnimatePresence>
          )}
        </span>

        {children ?? (
          <>
            <span className="inline-flex items-center gap-1.5 text-foreground/90">
              <BotIcon className="size-3.5 shrink-0 text-muted-foreground" />
              <span className="truncate font-medium">
                {status === "running" ? (
                  <TextShimmer
                    disableMotion={disableMotion}
                    className="text-xs font-medium"
                  >
                    {role}
                  </TextShimmer>
                ) : (
                  role
                )}
              </span>
            </span>

            {task ? (
              <span className="hidden truncate text-muted-foreground sm:inline">
                · {task}
              </span>
            ) : null}

            {model ? (
              <span className="rounded-full bg-muted/75 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                {model}
              </span>
            ) : null}

            {durationMs !== undefined ? (
              <span className="shrink-0 font-mono text-[11px] text-muted-foreground/75 tabular-nums">
                {formatMs(durationMs)}
              </span>
            ) : null}
          </>
        )}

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

function SubagentContent({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const { open, disableMotion } = useSubagent()

  return (
    <VelvetSpringCollapse open={open} spring="bouncy" disableMotion={disableMotion}>
      <div className="pt-1.5">
        <div
          data-slot="subagent-content"
          className={cn(
            "ml-3 flex flex-col gap-2 border-l-2 border-border/75 py-0.5 pl-3.5 text-xs",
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

function SubagentSummary({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="subagent-summary"
      className={cn(
        "text-xs leading-relaxed text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

export { Subagent, SubagentContent, SubagentSummary, SubagentTrigger }
