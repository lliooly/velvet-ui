"use client"

import * as React from "react"
import { motion } from "motion/react"

import { useVelvetMotion, useVelvetTransition } from "@/lib/motion"
import { cn } from "@/lib/utils"

export interface SkeletonProps extends React.ComponentProps<"div"> {
  disableMotion?: boolean
}

function Skeleton({
  className,
  disableMotion = false,
  ...props
}: SkeletonProps) {
  const { disabled: globalDisabled } = useVelvetMotion()
  const shimmerTransition = useVelvetTransition({
    duration: 1.6,
    repeat: Infinity,
    ease: "linear",
  })

  const isStatic = disableMotion || globalDisabled

  return (
    <div
      data-slot="skeleton"
      className={cn(
        "relative overflow-hidden rounded-2xl bg-muted",
        className
      )}
      {...props}
    >
      {!isStatic ? (
        <motion.div
          aria-hidden="true"
          initial={{ x: "-100%" }}
          animate={{ x: "100%" }}
          transition={shimmerTransition}
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-foreground/[0.06] to-transparent dark:via-foreground/[0.09]"
        />
      ) : null}
    </div>
  )
}

export { Skeleton }
