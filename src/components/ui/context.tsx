"use client"

import * as React from "react"
import { motion } from "motion/react"

import {
  useLiquidInteraction,
  useVelvetMotion,
  useVelvetSpring,
} from "@/lib/motion"
import { cn } from "@/lib/utils"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card"

export interface ContextTokenUsage {
  inputTokens?: number
  cachedInputTokens?: number
  reasoningTokens?: number
  outputTokens?: number
}

interface ContextUsageValue {
  usedTokens: number
  maxTokens: number
  percent: number
  usage?: ContextTokenUsage
  modelId?: string
  disableMotion: boolean
}

const ContextUsageContext = React.createContext<ContextUsageValue>({
  usedTokens: 0,
  maxTokens: 128000,
  percent: 0,
  usage: undefined,
  modelId: undefined,
  disableMotion: false,
})

export function useContextUsage() {
  return React.useContext(ContextUsageContext)
}

export function formatTokenCount(tokens: number): string {
  if (tokens >= 1_000_000) {
    return `${(tokens / 1_000_000).toFixed(2).replace(/\.?0+$/, "")}M`
  }
  if (tokens >= 1_000) {
    return `${(tokens / 1_000).toFixed(tokens >= 100_000 ? 0 : 1)}k`
  }
  return String(Math.round(tokens))
}

export interface ContextProps {
  /** Total tokens currently occupying the context window */
  usedTokens: number
  /** Maximum context window capacity for the active model */
  maxTokens: number
  /** Optional detailed token breakdown displayed inside ContextContent */
  usage?: ContextTokenUsage
  /** Optional model identifier displayed in the hover header */
  modelId?: string
  disableMotion?: boolean
  children: React.ReactNode
}

function Context({
  usedTokens,
  maxTokens,
  usage,
  modelId,
  disableMotion = false,
  children,
}: ContextProps) {
  const safeMax = Math.max(1, maxTokens)
  const percent = Math.min(100, Math.max(0, (usedTokens / safeMax) * 100))

  const ctx = React.useMemo<ContextUsageValue>(
    () => ({
      usedTokens,
      maxTokens: safeMax,
      percent,
      usage,
      modelId,
      disableMotion,
    }),
    [usedTokens, safeMax, percent, usage, modelId, disableMotion]
  )

  return (
    <ContextUsageContext.Provider value={ctx}>
      <HoverCard>{children}</HoverCard>
    </ContextUsageContext.Provider>
  )
}

function ContextRing({
  percent,
  size = 16,
  strokeWidth = 2.25,
  disableMotion,
}: {
  percent: number
  size?: number
  strokeWidth?: number
  disableMotion: boolean
}) {
  const { disabled: globalDisabled } = useVelvetMotion()
  const gentle = useVelvetSpring("gentle")
  const isStatic = disableMotion || globalDisabled

  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference * (1 - percent / 100)

  const toneClass =
    percent >= 90
      ? "text-destructive"
      : percent >= 75
        ? "text-amber-500"
        : "text-primary"

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      aria-hidden="true"
      className="shrink-0 -rotate-90"
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        className="text-muted-foreground/25"
      />
      {isStatic ? (
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className={toneClass}
        />
      ) : (
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={false}
          animate={{ strokeDashoffset: dashOffset }}
          transition={gentle}
          className={toneClass}
        />
      )}
    </svg>
  )
}

export interface ContextTriggerProps extends React.ComponentProps<"button"> {
  /** Shows numeric percentage beside the progress ring */
  showPercentage?: boolean
  disableMotion?: boolean
}

function ContextTrigger({
  showPercentage = true,
  disableMotion: localDisableMotion = false,
  className,
  style,
  children,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  ...props
}: ContextTriggerProps) {
  const { percent, disableMotion: rootDisableMotion } = useContextUsage()
  const isDisabledMotion = localDisableMotion || rootDisableMotion

  const liquid = useLiquidInteraction({
    disabled: isDisabledMotion,
    pressScale: 1.035,
    maxDrag: 4,
    dragFactor: 0.14,
    sheenSize: 80,
    sheenOpacity: 0.18,
  })

  const baseClassName = cn(
    "relative inline-flex h-7 cursor-pointer items-center gap-1.5 overflow-hidden rounded-full px-2 text-xs font-medium text-muted-foreground transition-colors select-none hover:bg-muted/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
    className
  )

  const content = (
    <span className="relative z-10 inline-flex items-center gap-1.5">
      {children ?? (
        <>
          <ContextRing percent={percent} disableMotion={isDisabledMotion} />
          {showPercentage ? (
            <span className="font-mono text-[11px] tabular-nums">
              {Math.round(percent)}%
            </span>
          ) : null}
        </>
      )}
    </span>
  )

  const triggerEl = liquid.isStatic ? (
    <button
      type="button"
      data-slot="context-trigger"
      style={style}
      onPointerEnter={onPointerEnter}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      onPointerDown={onPointerDown}
      className={baseClassName}
      {...props}
    >
      {content}
    </button>
  ) : (
    <motion.button
      type="button"
      data-slot="context-trigger"
      style={liquid.motionStyle ? { ...liquid.motionStyle, ...style } : style}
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
      className={baseClassName}
      {...(props as React.ComponentProps<typeof motion.button>)}
    >
      {liquid.isActive ? (
        <motion.span
          aria-hidden="true"
          style={liquid.sheenStyle}
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
        />
      ) : null}
      {content}
    </motion.button>
  )

  return <HoverCardTrigger render={triggerEl} />
}

function ContextContent({
  side = "top",
  sideOffset = 8,
  className,
  children,
  ...props
}: React.ComponentProps<typeof HoverCardContent>) {
  const { disableMotion } = useContextUsage()

  return (
    <HoverCardContent
      data-slot="context-content"
      side={side}
      sideOffset={sideOffset}
      disableMotion={disableMotion}
      className={cn("w-64 rounded-3xl p-3.5 text-xs", className)}
      {...props}
    >
      <div className="flex flex-col gap-3">{children}</div>
    </HoverCardContent>
  )
}

function ContextHeader({ className, ...props }: React.ComponentProps<"div">) {
  const { usedTokens, maxTokens, percent, modelId, disableMotion } =
    useContextUsage()
  const { disabled: globalDisabled } = useVelvetMotion()
  const gentle = useVelvetSpring("gentle")
  const isStatic = disableMotion || globalDisabled

  const barTone =
    percent >= 90
      ? "bg-destructive"
      : percent >= 75
        ? "bg-amber-500"
        : "bg-primary"

  return (
    <div
      data-slot="context-header"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-medium text-foreground">
          {Math.round(percent)}% context used
        </span>
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {formatTokenCount(usedTokens)} / {formatTokenCount(maxTokens)}
        </span>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
        {isStatic ? (
          <div
            style={{ width: `${percent}%` }}
            className={cn("h-full rounded-full", barTone)}
          />
        ) : (
          <motion.div
            initial={false}
            animate={{ width: `${percent}%` }}
            transition={gentle}
            className={cn("h-full rounded-full", barTone)}
          />
        )}
      </div>

      {modelId ? (
        <span className="font-mono text-[10.5px] text-muted-foreground">
          {modelId}
        </span>
      ) : null}
    </div>
  )
}

function ContextRow({
  label,
  value,
  dotClassName,
  className,
}: {
  label: React.ReactNode
  value: React.ReactNode
  dotClassName?: string
  className?: string
}) {
  return (
    <div
      data-slot="context-row"
      className={cn(
        "flex items-center justify-between gap-2 text-[11.5px]",
        className
      )}
    >
      <span className="inline-flex items-center gap-1.5 text-muted-foreground">
        {dotClassName ? (
          <span className={cn("size-1.5 rounded-full", dotClassName)} />
        ) : null}
        {label}
      </span>
      <span className="font-mono font-medium text-foreground tabular-nums">
        {value}
      </span>
    </div>
  )
}

function ContextBreakdown({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const { usage } = useContextUsage()
  if (!usage) return null

  return (
    <div
      data-slot="context-breakdown"
      className={cn(
        "flex flex-col gap-1.5 border-t border-border/60 pt-2.5",
        className
      )}
      {...props}
    >
      {usage.inputTokens !== undefined ? (
        <ContextRow
          label="Input"
          value={formatTokenCount(usage.inputTokens)}
          dotClassName="bg-primary"
        />
      ) : null}
      {usage.cachedInputTokens !== undefined ? (
        <ContextRow
          label="Cached"
          value={formatTokenCount(usage.cachedInputTokens)}
          dotClassName="bg-emerald-500"
        />
      ) : null}
      {usage.reasoningTokens !== undefined ? (
        <ContextRow
          label="Reasoning"
          value={formatTokenCount(usage.reasoningTokens)}
          dotClassName="bg-violet-500"
        />
      ) : null}
      {usage.outputTokens !== undefined ? (
        <ContextRow
          label="Output"
          value={formatTokenCount(usage.outputTokens)}
          dotClassName="bg-sky-500"
        />
      ) : null}
    </div>
  )
}

function ContextFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="context-footer"
      className={cn(
        "flex items-center justify-between gap-2 border-t border-border/60 pt-2 text-[11px] text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Context,
  ContextBreakdown,
  ContextContent,
  ContextFooter,
  ContextHeader,
  ContextRow,
  ContextTrigger,
}
