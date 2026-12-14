"use client"

import * as React from "react"
import { BrainIcon, ChevronDownIcon } from "lucide-react"
import { motion } from "motion/react"

import {
  useLiquidInteraction,
  useVelvetAutoCollapse,
  VelvetSpringCollapse,
} from "@/lib/motion"
import { cn } from "@/lib/utils"
import { Collapsible, CollapsibleTrigger } from "@/components/ui/collapsible"
import { TextShimmer } from "@/components/ui/shimmer"

interface ReasoningContextValue {
  open: boolean
  isStreaming: boolean
  duration: number
  disableMotion: boolean
}

const ReasoningContext = React.createContext<ReasoningContextValue>({
  open: false,
  isStreaming: false,
  duration: 0,
  disableMotion: false,
})

export function useReasoning() {
  return React.useContext(ReasoningContext)
}

export interface ReasoningProps extends React.ComponentProps<"div"> {
  /** Whether the model is actively streaming reasoning tokens */
  isStreaming?: boolean
  /** Controlled open state */
  open?: boolean
  /** Initial open state (defaults to matching isStreaming) */
  defaultOpen?: boolean
  /** Callback when open state changes */
  onOpenChange?: (open: boolean) => void
  /** Explicit duration in seconds (auto-measured during streaming if omitted) */
  duration?: number
  /** Automatically expand while streaming and collapse once finished */
  autoCollapse?: boolean
  /** Delay in ms before auto-collapsing after streaming stops */
  autoCollapseDelay?: number
  /** Disables Velvet spring and shimmer animations */
  disableMotion?: boolean
}

function Reasoning({
  isStreaming = false,
  open: controlledOpen,
  defaultOpen,
  onOpenChange,
  duration: controlledDuration,
  autoCollapse = true,
  autoCollapseDelay = 700,
  disableMotion = false,
  className,
  children,
  ...props
}: ReasoningProps) {
  const { open: resolvedOpen, setOpen: handleOpenChange } =
    useVelvetAutoCollapse({
      enabled: autoCollapse,
      active: isStreaming,
      completed: !isStreaming,
      delay: autoCollapseDelay,
      open: controlledOpen,
      defaultOpen: defaultOpen ?? isStreaming,
      onOpenChange,
    })
  const [elapsedSeconds, setElapsedSeconds] = React.useState(
    controlledDuration ?? 0
  )
  const startTimeRef = React.useRef<number | null>(null)

  const resolvedDuration =
    controlledDuration !== undefined ? controlledDuration : elapsedSeconds

  // Track elapsed reasoning time while streaming when duration is not controlled
  React.useEffect(() => {
    if (controlledDuration !== undefined) return

    if (isStreaming) {
      if (startTimeRef.current === null) {
        startTimeRef.current = Date.now()
      }
      const interval = setInterval(() => {
        if (startTimeRef.current !== null) {
          setElapsedSeconds(
            Math.max(0, Math.round((Date.now() - startTimeRef.current) / 1000))
          )
        }
      }, 250)
      return () => clearInterval(interval)
    }

    if (startTimeRef.current !== null) {
      setElapsedSeconds(
        Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000))
      )
      startTimeRef.current = null
    }
  }, [isStreaming, controlledDuration])

  const ctx = React.useMemo<ReasoningContextValue>(
    () => ({
      open: resolvedOpen,
      isStreaming,
      duration: resolvedDuration,
      disableMotion,
    }),
    [resolvedOpen, isStreaming, resolvedDuration, disableMotion]
  )

  return (
    <ReasoningContext.Provider value={ctx}>
      <div
        data-slot="reasoning"
        data-streaming={isStreaming ? "true" : "false"}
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
    </ReasoningContext.Provider>
  )
}

function defaultThinkingLabel(isStreaming: boolean, duration: number) {
  if (isStreaming) {
    return duration > 0 ? `Thinking... ${duration}s` : "Thinking..."
  }
  if (duration > 0) {
    return `Thought for ${duration}s`
  }
  return "Thought process"
}

export interface ReasoningTriggerProps
  extends React.ComponentProps<typeof CollapsibleTrigger> {
  /** Custom leading icon (defaults to BrainIcon) */
  icon?: React.ReactNode
  /** Custom label generator based on streaming state and elapsed seconds */
  getThinkingLabel?: (isStreaming: boolean, duration: number) => React.ReactNode
}

function ReasoningTrigger({
  icon,
  getThinkingLabel = defaultThinkingLabel,
  className,
  children,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  ...props
}: ReasoningTriggerProps) {
  const { open, isStreaming, duration, disableMotion } = useReasoning()
  const label = children ?? getThinkingLabel(isStreaming, duration)

  const liquid = useLiquidInteraction({
    disabled: disableMotion,
    pressScale: 1.032,
    maxDrag: 5,
    dragFactor: 0.14,
    sheenSize: 100,
    sheenOpacity: 0.18,
  })

  const motionRender = React.useMemo(() => {
    if (props.render) return props.render
    if (liquid.isStatic) return undefined
    return <motion.button style={liquid.motionStyle} />
  }, [props.render, liquid.isStatic, liquid.motionStyle])

  return (
    <CollapsibleTrigger
      data-slot="reasoning-trigger"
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
        "group/reasoning-trigger relative inline-flex max-w-full cursor-pointer items-center gap-2 overflow-hidden rounded-full px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors select-none hover:bg-muted/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 dark:hover:bg-muted/50",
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
        <span className="inline-flex shrink-0 items-center justify-center [&>svg]:size-3.5">
          {icon ?? <BrainIcon />}
        </span>

        <span className="truncate">
          {isStreaming ? (
            <TextShimmer
              disableMotion={disableMotion}
              className="text-xs font-medium"
            >
              {label}
            </TextShimmer>
          ) : (
            label
          )}
        </span>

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

export interface ReasoningContentProps extends React.ComponentProps<"div"> {
  /** Optional max-height in px for long reasoning traces (auto-scrolls while streaming) */
  maxHeight?: number
}

function ReasoningContent({
  maxHeight = 280,
  className,
  style,
  children,
  ...props
}: ReasoningContentProps) {
  const { open, isStreaming, disableMotion } = useReasoning()
  const viewportRef = React.useRef<HTMLDivElement | null>(null)

  React.useEffect(() => {
    if (!isStreaming) return
    const el = viewportRef.current
    if (!el) return
    el.scrollTop = el.scrollHeight
  }, [isStreaming, children])

  return (
    <VelvetSpringCollapse open={open} spring="bouncy" disableMotion={disableMotion}>
      <div className="pt-2">
        <div
          ref={viewportRef}
          data-slot="reasoning-content"
          style={{ maxHeight, ...style }}
          className={cn(
            "ml-3 overflow-y-auto border-l-2 border-border/80 py-0.5 pr-2 pl-3.5 text-xs leading-relaxed break-words whitespace-pre-wrap text-muted-foreground",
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

export { Reasoning, ReasoningContent, ReasoningTrigger }
