"use client"

import * as React from "react"
import { Loader2Icon } from "lucide-react"
import { motion } from "motion/react"

import {
  useVelvetMotion,
  useVelvetSpring,
} from "@/lib/motion"
import { cn } from "@/lib/utils"

export interface SpinnerProps extends React.ComponentProps<"svg"> {
  disableMotion?: boolean
}

function Spinner({
  className,
  disableMotion = false,
  style,
  ...props
}: SpinnerProps) {
  const { timeScale, disabled: globalDisabled } = useVelvetMotion()
  const micro = useVelvetSpring("micro")
  const isStatic = disableMotion || globalDisabled
  const durationSeconds = 0.9 / Math.max(0.1, timeScale)

  return (
    <motion.span
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      initial={isStatic ? false : { opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={isStatic ? undefined : { opacity: 0, scale: 0.85 }}
      transition={isStatic ? { duration: 0 } : micro}
      className="inline-flex shrink-0 items-center justify-center"
    >
      <Loader2Icon
        style={
          isStatic
            ? style
            : { animationDuration: `${durationSeconds}s`, ...style }
        }
        className={cn("size-4", !isStatic && "animate-spin", className)}
        {...props}
      />
    </motion.span>
  )
}

export { Spinner }
