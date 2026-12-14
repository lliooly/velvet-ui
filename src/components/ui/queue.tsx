"use client"

import * as React from "react"
import {
  CheckCircle2Icon,
  ChevronDownIcon,
  CircleDotIcon,
  ClockIcon,
} from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import {
  useLiquidInteraction,
  useVelvetAutoCollapse,
  useVelvetLayoutEnabled,
  useVelvetMotion,
  useVelvetSpring,
  VelvetSpringCollapse,
} from "@/lib/motion"
import { cn } from "@/lib/utils"
import { Button, type ButtonProps } from "@/components/ui/button"
import { Collapsible, CollapsibleTrigger } from "@/components/ui/collapsible"

interface QueueContextValue {
  disableMotion: boolean
}

const QueueContext = React.createContext<QueueContextValue>({
  disableMotion: false,
})

export interface QueueProps extends React.ComponentProps<"div"> {
  disableMotion?: boolean
}

function Queue({
  disableMotion = false,
  className,
  ...props
}: QueueProps) {
  const ctx = React.useMemo(() => ({ disableMotion }), [disableMotion])

  return (
    <QueueContext.Provider value={ctx}>
      <div
        data-slot="queue"
        className={cn(
          "flex w-full min-w-0 flex-col gap-2 rounded-3xl border border-border/80 bg-card/80 p-3 text-xs backdrop-blur-md dark:border-border/85 dark:bg-card/75",
          className
        )}
        {...props}
      />
    </QueueContext.Provider>
  )
}

interface QueueSectionContextValue {
  open: boolean
}

const QueueSectionContext = React.createContext<QueueSectionContextValue>({
  open: true,
})

export interface QueueSectionProps extends React.ComponentProps<"div"> {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Marks all queued items in this section finished; triggers autoCollapse when enabled */
  completed?: boolean
  /** Automatically collapses when completed transitions to true and reopens when new items arrive */
  autoCollapse?: boolean
  /** Delay in ms before auto-collapsing after completion */
  autoCollapseDelay?: number
}

function QueueSection({
  open: controlledOpen,
  defaultOpen = true,
  onOpenChange,
  completed,
  autoCollapse = true,
  autoCollapseDelay = 650,
  className,
  children,
  ...props
}: QueueSectionProps) {
  const { disableMotion } = React.useContext(QueueContext)
  const { open: resolvedOpen, setOpen: handleOpenChange } =
    useVelvetAutoCollapse({
      enabled: autoCollapse && completed !== undefined,
      active: false,
      completed: Boolean(completed),
      reopenOnReset: true,
      delay: autoCollapseDelay,
      open: controlledOpen,
      defaultOpen,
      onOpenChange,
    })

  return (
    <QueueSectionContext.Provider value={{ open: resolvedOpen }}>
      <div
        data-slot="queue-section"
        data-open={resolvedOpen ? "true" : "false"}
        className={cn("flex flex-col", className)}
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
    </QueueSectionContext.Provider>
  )
}

export interface QueueSectionTriggerProps
  extends React.ComponentProps<typeof CollapsibleTrigger> {
  count?: number
}

function QueueSectionTrigger({
  count,
  className,
  children,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  ...props
}: QueueSectionTriggerProps) {
  const { disableMotion } = React.useContext(QueueContext)
  const { open } = React.useContext(QueueSectionContext)

  const liquid = useLiquidInteraction({
    disabled: disableMotion,
    pressScale: 1.02,
    maxDrag: 4,
    dragFactor: 0.12,
    sheenSize: 120,
    sheenOpacity: 0.15,
  })

  const motionRender = React.useMemo(() => {
    if (props.render) return props.render
    if (liquid.isStatic) return undefined
    return <motion.button style={liquid.motionStyle} />
  }, [props.render, liquid.isStatic, liquid.motionStyle])

  return (
    <CollapsibleTrigger
      data-slot="queue-section-trigger"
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
        "relative flex w-full cursor-pointer items-center justify-between gap-2 overflow-hidden rounded-xl px-2 py-1 text-left text-[11.5px] font-medium text-muted-foreground transition-colors select-none hover:bg-muted/55 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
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

      <span className="relative z-10 inline-flex items-center gap-1.5">
        <span>{children}</span>
        {count !== undefined ? (
          <span className="rounded-full bg-muted px-1.5 py-0.2 font-mono text-[10px] text-muted-foreground tabular-nums">
            {count}
          </span>
        ) : null}
      </span>

      <ChevronDownIcon
        className={cn(
          "relative z-10 size-3.5 opacity-70 transition-transform duration-200",
          open && "rotate-180"
        )}
      />
    </CollapsibleTrigger>
  )
}

function QueueSectionContent({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const { disableMotion } = React.useContext(QueueContext)
  const { open } = React.useContext(QueueSectionContext)

  return (
    <VelvetSpringCollapse open={open} spring="bouncy" disableMotion={disableMotion}>
      <div
        data-slot="queue-section-content"
        className={cn("pt-1", className)}
        {...props}
      >
        {children}
      </div>
    </VelvetSpringCollapse>
  )
}

function QueueList({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const { disableMotion } = React.useContext(QueueContext)
  const { disabled: globalDisabled } = useVelvetMotion()
  const isStatic = disableMotion || globalDisabled

  return (
    <div
      data-slot="queue-list"
      className={cn("flex flex-col gap-1", className)}
      {...props}
    >
      {isStatic ? (
        children
      ) : (
        <AnimatePresence initial={false} mode="popLayout">
          {children}
        </AnimatePresence>
      )}
    </div>
  )
}

export type QueueItemStatus = "queued" | "running" | "completed"

export interface QueueItemProps extends React.ComponentProps<"div"> {
  status?: QueueItemStatus
}

function QueueItem({
  status = "queued",
  className,
  children,
  ...props
}: QueueItemProps) {
  const { disableMotion } = React.useContext(QueueContext)
  const { disabled: globalDisabled } = useVelvetMotion()
  const velvet = useVelvetSpring("velvet")
  const layoutEnabled = useVelvetLayoutEnabled(disableMotion)
  const isStatic = disableMotion || globalDisabled

  const baseClassName = cn(
    "group/queue-item flex items-center justify-between gap-2 rounded-2xl px-2.5 py-1.5 transition-colors hover:bg-muted/50",
    status === "completed" && "opacity-70",
    className
  )

  if (isStatic) {
    return (
      <div
        data-slot="queue-item"
        data-status={status}
        className={baseClassName}
        {...props}
      >
        {children}
      </div>
    )
  }

  return (
    <motion.div
      data-slot="queue-item"
      data-status={status}
      layout={layoutEnabled}
      initial={{ opacity: 0, y: 6, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={velvet}
      className={baseClassName}
      {...(props as React.ComponentProps<typeof motion.div>)}
    >
      {children}
    </motion.div>
  )
}

function QueueItemIndicator({
  status = "queued",
  className,
}: {
  status?: QueueItemStatus
  className?: string
}) {
  return (
    <span
      data-slot="queue-item-indicator"
      className={cn(
        "inline-flex size-4 shrink-0 items-center justify-center",
        className
      )}
    >
      {status === "completed" ? (
        <CheckCircle2Icon className="size-3.5 text-emerald-600 dark:text-emerald-400" />
      ) : status === "running" ? (
        <CircleDotIcon className="size-3.5 text-primary" />
      ) : (
        <ClockIcon className="size-3.5 text-muted-foreground/75" />
      )}
    </span>
  )
}

function QueueItemContent({
  completed = false,
  className,
  ...props
}: React.ComponentProps<"div"> & { completed?: boolean }) {
  return (
    <div
      data-slot="queue-item-content"
      className={cn(
        "min-w-0 flex-1 truncate text-xs text-foreground/90",
        completed && "text-muted-foreground line-through decoration-muted-foreground/45",
        className
      )}
      {...props}
    />
  )
}

function QueueItemActions({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="queue-item-actions"
      className={cn(
        "flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity duration-150 group-focus-within/queue-item:opacity-100 group-hover/queue-item:opacity-100",
        className
      )}
      {...props}
    />
  )
}

function QueueItemAction({
  variant = "ghost",
  size = "icon-xs",
  className,
  disableMotion: localDisableMotion = false,
  ...props
}: ButtonProps) {
  const { disableMotion: rootDisableMotion } = React.useContext(QueueContext)
  return (
    <Button
      type="button"
      data-slot="queue-item-action"
      variant={variant}
      size={size}
      disableMotion={localDisableMotion || rootDisableMotion}
      className={cn("size-6 rounded-lg text-muted-foreground hover:text-foreground", className)}
      {...props}
    />
  )
}

export {
  Queue,
  QueueItem,
  QueueItemAction,
  QueueItemActions,
  QueueItemContent,
  QueueItemIndicator,
  QueueList,
  QueueSection,
  QueueSectionContent,
  QueueSectionTrigger,
}
