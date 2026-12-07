"use client"

import * as React from "react"
import { Progress as ProgressPrimitive } from "@base-ui/react/progress"
import { motion } from "motion/react"

import {
  useVelvetMotion,
  useVelvetSpring,
  useVelvetTransition,
} from "@/lib/motion"
import { cn } from "@/lib/utils"

interface ProgressContextValue {
  value: number | null
  max: number
  disableMotion: boolean
}

const ProgressContext = React.createContext<ProgressContextValue>({
  value: 0,
  max: 100,
  disableMotion: false,
})

export interface ProgressProps extends ProgressPrimitive.Root.Props {
  disableMotion?: boolean
}

function Progress({
  className,
  children,
  value,
  max = 100,
  disableMotion = false,
  ...props
}: ProgressProps) {
  return (
    <ProgressContext.Provider
      value={{ value: value ?? null, max, disableMotion }}
    >
      <ProgressPrimitive.Root
        value={value}
        max={max}
        data-slot="progress"
        className={cn("flex w-full flex-wrap gap-3", className)}
        {...props}
      >
        {children}
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </ProgressPrimitive.Root>
    </ProgressContext.Provider>
  )
}

function ProgressTrack({ className, ...props }: ProgressPrimitive.Track.Props) {
  return (
    <ProgressPrimitive.Track
      className={cn(
        "relative flex h-3 w-full items-center overflow-hidden rounded-full bg-muted/90 backdrop-blur-sm",
        className
      )}
      data-slot="progress-track"
      {...props}
    />
  )
}

function ProgressIndicator({
  className,
  ...props
}: ProgressPrimitive.Indicator.Props) {
  const { value, max, disableMotion } = React.useContext(ProgressContext)
  const { disabled: globalDisabled } = useVelvetMotion()
  const gentle = useVelvetSpring("gentle")
  const indeterminateTransition = useVelvetTransition({
    duration: 1.5,
    repeat: Infinity,
    ease: "easeInOut",
  })

  const isStatic = disableMotion || globalDisabled
  const isIndeterminate = value === null
  const ratio = isIndeterminate ? 0 : Math.min(1, Math.max(0, value / max))

  return (
    <ProgressPrimitive.Indicator
      data-slot="progress-indicator"
      render={
        isIndeterminate ? (
          <motion.div
            key="indeterminate"
            initial={{ x: "-100%" }}
            animate={isStatic ? { x: "0%" } : { x: ["-100%", "220%"] }}
            transition={indeterminateTransition}
            style={{ width: "45%" }}
          />
        ) : (
          <motion.div
            key="determinate"
            initial={isStatic ? false : { x: 0, width: "0%" }}
            animate={{ x: 0, width: `${ratio * 100}%` }}
            transition={isStatic ? { duration: 0 } : gentle}
          />
        )
      }
      className={cn("h-full rounded-full bg-primary", className)}
      {...props}
    />
  )
}

function ProgressLabel({ className, ...props }: ProgressPrimitive.Label.Props) {
  return (
    <ProgressPrimitive.Label
      className={cn("text-sm font-medium", className)}
      data-slot="progress-label"
      {...props}
    />
  )
}

function ProgressValue({ className, ...props }: ProgressPrimitive.Value.Props) {
  return (
    <ProgressPrimitive.Value
      className={cn(
        "ml-auto text-sm text-muted-foreground tabular-nums",
        className
      )}
      data-slot="progress-value"
      {...props}
    />
  )
}

export {
  Progress,
  ProgressTrack,
  ProgressIndicator,
  ProgressLabel,
  ProgressValue,
}
