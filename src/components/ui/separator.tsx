"use client"

import * as React from "react"
import { Separator as SeparatorPrimitive } from "@base-ui/react/separator"
import { motion } from "motion/react"

import {
  useVelvetMotion,
  useVelvetSpring,
} from "@/lib/motion"
import { cn } from "@/lib/utils"

function Separator({
  className,
  orientation = "horizontal",
  animated = false,
  disableMotion = false,
  ...props
}: SeparatorPrimitive.Props & {
  /** Smoothly draws the hairline outward from center on mount */
  animated?: boolean
  disableMotion?: boolean
}) {
  const { disabled: globalDisabled } = useVelvetMotion()
  const spring = useVelvetSpring("gentle")
  const shouldAnimate = animated && !disableMotion && !globalDisabled

  return (
    <SeparatorPrimitive
      data-slot="separator"
      orientation={orientation}
      className={cn(
        "shrink-0 bg-border data-horizontal:h-px data-horizontal:w-full data-vertical:w-px data-vertical:self-stretch",
        className
      )}
      render={
        shouldAnimate ? (
          <motion.div
            initial={
              orientation === "horizontal"
                ? { scaleX: 0, opacity: 0 }
                : { scaleY: 0, opacity: 0 }
            }
            animate={
              orientation === "horizontal"
                ? { scaleX: 1, opacity: 1 }
                : { scaleY: 1, opacity: 1 }
            }
            transition={spring}
          />
        ) : undefined
      }
      {...props}
    />
  )
}

export { Separator }
