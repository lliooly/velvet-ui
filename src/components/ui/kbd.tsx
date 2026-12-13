"use client"

import * as React from "react"
import { motion } from "motion/react"

import {
  useVelvetMotion,
  useVelvetSpring,
} from "@/lib/motion"
import { cn } from "@/lib/utils"

function Kbd({
  className,
  pressed = false,
  disableMotion = false,
  ...props
}: React.ComponentProps<"kbd"> & {
  /** Visually depresses the keycap with a crisp spring tap */
  pressed?: boolean
  disableMotion?: boolean
}) {
  const { disabled: globalDisabled } = useVelvetMotion()
  const isStatic = disableMotion || globalDisabled
  const spring = useVelvetSpring("micro")

  const baseClassName = cn(
    "inline-flex h-6 w-fit min-w-6 items-center justify-center gap-1 rounded-lg border border-border/80 bg-muted/80 px-1.5 font-mono text-xs font-medium text-muted-foreground shadow-[0_1px_0_0_var(--border)] backdrop-blur-sm select-none in-data-[slot=input-group]:border-transparent in-data-[slot=input-group]:bg-input in-data-[slot=input-group]:shadow-none in-data-[slot=tooltip-content]:border-transparent in-data-[slot=tooltip-content]:bg-background/20 in-data-[slot=tooltip-content]:text-background in-data-[slot=tooltip-content]:shadow-none dark:in-data-[slot=tooltip-content]:bg-background/10 [&_svg:not([class*='size-'])]:size-3",
    pressed && "bg-foreground text-background border-foreground shadow-none",
    className
  )

  if (isStatic) {
    return <kbd data-slot="kbd" data-pressed={pressed || undefined} className={baseClassName} {...props} />
  }

  return (
    <motion.kbd
      data-slot="kbd"
      data-pressed={pressed || undefined}
      animate={{
        y: pressed ? 1.5 : 0,
        scale: pressed ? 0.94 : 1,
      }}
      transition={spring}
      className={baseClassName}
      {...(props as React.ComponentProps<typeof motion.kbd>)}
    />
  )
}

function KbdGroup({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="kbd-group"
      className={cn("inline-flex items-center gap-1", className)}
      {...props}
    />
  )
}

export { Kbd, KbdGroup }
