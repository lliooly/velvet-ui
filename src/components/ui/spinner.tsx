"use client"

import * as React from "react"
import { Loader2Icon } from "lucide-react"
import { motion } from "motion/react"

import {
  useVelvetMotion,
  useVelvetSpring,
  useVelvetTransition,
} from "@/lib/motion"
import { cn } from "@/lib/utils"

export interface SpinnerProps extends React.ComponentProps<"svg"> {
  disableMotion?: boolean
}

function Spinner({
  className,
  disableMotion = false,
  ...props
}: SpinnerProps) {
  const { disabled: globalDisabled } = useVelvetMotion()
  const micro = useVelvetSpring("micro")
  const spinTransition = useVelvetTransition({
    duration: 0.9,
    repeat: Infinity,
    ease: "linear",
  })

  const isStatic = disableMotion || globalDisabled

  return (
    <motion.span
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      initial={isStatic ? false : { opacity: 0, scale: 0.85 }}
      animate={
        isStatic
          ? { opacity: 1, scale: 1 }
          : { opacity: 1, scale: 1, rotate: 360 }
      }
      exit={isStatic ? undefined : { opacity: 0, scale: 0.85 }}
      transition={
        isStatic
          ? { duration: 0 }
          : {
              opacity: micro,
              scale: micro,
              rotate: spinTransition,
            }
      }
      className="inline-flex shrink-0 items-center justify-center"
    >
      <Loader2Icon className={cn("size-4", className)} {...props} />
    </motion.span>
  )
}

export { Spinner }
