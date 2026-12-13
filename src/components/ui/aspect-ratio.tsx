"use client"

import * as React from "react"
import { motion } from "motion/react"

import {
  useVelvetMotion,
  useVelvetSpring,
} from "@/lib/motion"
import { cn } from "@/lib/utils"

function AspectRatio({
  ratio,
  className,
  animated = false,
  disableMotion = false,
  style,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  ratio: number
  /** Enables gentle spring entrance for media frames */
  animated?: boolean
  disableMotion?: boolean
}) {
  const { disabled: globalDisabled } = useVelvetMotion()
  const spring = useVelvetSpring("gentle")
  const shouldAnimate = animated && !disableMotion && !globalDisabled

  const mergedStyle = {
    "--ratio": ratio,
    ...style,
  } as React.CSSProperties

  if (!shouldAnimate) {
    return (
      <div
        data-slot="aspect-ratio"
        style={mergedStyle}
        className={cn("relative aspect-(--ratio) overflow-hidden", className)}
        {...props}
      >
        {children}
      </div>
    )
  }

  return (
    <motion.div
      data-slot="aspect-ratio"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={spring}
      style={mergedStyle}
      className={cn("relative aspect-(--ratio) overflow-hidden", className)}
      {...(props as React.ComponentProps<typeof motion.div>)}
    >
      {children}
    </motion.div>
  )
}

export { AspectRatio }
