"use client"

import * as React from "react"
import { AnimatePresence, motion } from "motion/react"

import {
  useVelvetMotion,
  useVelvetSpring,
  useVelvetTransition,
  velvetDuration,
  velvetEase,
} from "@/lib/motion"
import { cn } from "@/lib/utils"
import { Spinner } from "@/components/ui/spinner"

export interface TextShimmerProps extends React.ComponentProps<"span"> {
  /** Sweep cycle duration in seconds (scaled by VelvetMotionProvider timeScale) */
  duration?: number
  /** Controls the highlight band width relative to text length */
  spread?: number
  /** Set to false to settle into static text without unmounting */
  active?: boolean
  /** Disable shimmer animation for this element */
  disableMotion?: boolean
}

function TextShimmer({
  children,
  className,
  style,
  duration = 2.2,
  spread = 2,
  active = true,
  disableMotion = false,
  ...props
}: TextShimmerProps) {
  const { disabled: globalDisabled } = useVelvetMotion()
  const isStatic = !active || disableMotion || globalDisabled

  const shimmerTransition = useVelvetTransition({
    duration,
    repeat: Infinity,
    ease: "linear",
  })

  const textLength = typeof children === "string" ? children.length : 18
  const dynamicSpread = React.useMemo(
    () => Math.min(84, Math.max(24, textLength * spread)),
    [textLength, spread]
  )

  if (isStatic) {
    return (
      <span
        data-slot="text-shimmer"
        data-active="false"
        style={style}
        className={cn(
          "inline-block text-muted-foreground transition-colors",
          className
        )}
        {...props}
      >
        {children}
      </span>
    )
  }

  return (
    <motion.span
      data-slot="text-shimmer"
      data-active="true"
      initial={{ backgroundPosition: "100% center" }}
      animate={{ backgroundPosition: "0% center" }}
      transition={shimmerTransition}
      style={
        {
          "--shimmer-spread": `${dynamicSpread}px`,
          backgroundImage:
            "linear-gradient(90deg, transparent calc(50% - var(--shimmer-spread)), var(--foreground) 50%, transparent calc(50% + var(--shimmer-spread))), linear-gradient(color-mix(in oklch, var(--muted-foreground) 72%, transparent), color-mix(in oklch, var(--muted-foreground) 72%, transparent))",
          backgroundSize: "250% 100%, auto",
          backgroundRepeat: "no-repeat, padding-box",
          ...style,
        } as React.CSSProperties
      }
      className={cn(
        "inline-block bg-clip-text text-transparent select-none",
        className
      )}
      {...(props as React.ComponentProps<typeof motion.span>)}
    >
      {children}
    </motion.span>
  )
}

export interface AgentStatusProps extends React.ComponentProps<"div"> {
  /** Current status label shown beside the indicator */
  label: React.ReactNode
  /** Explicit key to trigger vertical spring roll when label is JSX */
  statusKey?: string | number
  /** Optional custom leading icon (takes precedence over showSpinner) */
  icon?: React.ReactNode
  /** Renders the built-in Velvet Spinner when no custom icon is passed */
  showSpinner?: boolean
  /** Applies TextShimmer sweep to the status label */
  shimmer?: boolean
  /** Shimmer sweep duration in seconds */
  shimmerDuration?: number
  /** Disables label roll and shimmer animations */
  disableMotion?: boolean
}

function AgentStatus({
  label,
  statusKey,
  icon,
  showSpinner = true,
  shimmer = true,
  shimmerDuration = 2.2,
  disableMotion = false,
  className,
  ...props
}: AgentStatusProps) {
  const { disabled: globalDisabled } = useVelvetMotion()
  const snappy = useVelvetSpring("snappy")
  const fadeTransition = useVelvetTransition({
    duration: velvetDuration.fast,
    ease: velvetEase,
  })
  const isStatic = disableMotion || globalDisabled

  const resolvedKey =
    statusKey !== undefined
      ? String(statusKey)
      : typeof label === "string" || typeof label === "number"
        ? String(label)
        : "status"

  const renderedLabel = shimmer ? (
    <TextShimmer
      duration={shimmerDuration}
      disableMotion={disableMotion}
      className="truncate text-sm font-medium"
    >
      {label}
    </TextShimmer>
  ) : (
    <span className="truncate text-sm font-medium text-muted-foreground">
      {label}
    </span>
  )

  return (
    <div
      data-slot="agent-status"
      role="status"
      aria-live="polite"
      className={cn(
        "inline-flex min-w-0 items-center gap-2 text-sm text-muted-foreground",
        className
      )}
      {...props}
    >
      {icon ? (
        <span
          data-slot="agent-status-icon"
          className="inline-flex shrink-0 items-center justify-center [&>svg]:size-3.5"
        >
          {icon}
        </span>
      ) : showSpinner ? (
        <Spinner
          disableMotion={disableMotion}
          className="size-3.5 text-muted-foreground"
        />
      ) : null}

      <span className="relative inline-flex min-w-0 overflow-hidden py-0.5">
        {isStatic ? (
          <span className="inline-flex min-w-0 items-center">
            {renderedLabel}
          </span>
        ) : (
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={resolvedKey}
              initial={{ opacity: 0, y: 7, filter: "blur(2px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -7, filter: "blur(2px)" }}
              transition={{
                y: snappy,
                opacity: fadeTransition,
                filter: fadeTransition,
              }}
              className="inline-flex min-w-0 items-center"
            >
              {renderedLabel}
            </motion.span>
          </AnimatePresence>
        )}
      </span>
    </div>
  )
}

export { AgentStatus, TextShimmer }
