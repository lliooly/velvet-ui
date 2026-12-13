"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { motion } from "motion/react"

import {
  useVelvetMotion,
  useVelvetSpring,
  useVelvetTransition,
  velvetDuration,
  velvetEase,
} from "@/lib/motion"
import { cn } from "@/lib/utils"

function Empty({
  className,
  disableMotion = false,
  ...props
}: React.ComponentProps<"div"> & { disableMotion?: boolean }) {
  const { disabled: globalDisabled } = useVelvetMotion()
  const isStatic = disableMotion || globalDisabled
  const spring = useVelvetSpring("gentle")
  const opacityTransition = useVelvetTransition({
    duration: velvetDuration.normal,
    ease: velvetEase,
  })

  if (isStatic) {
    return (
      <div
        data-slot="empty"
        className={cn(
          "flex w-full min-w-0 flex-1 flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-border/80 bg-muted/20 p-10 text-center text-balance backdrop-blur-sm",
          className
        )}
        {...props}
      />
    )
  }

  return (
    <motion.div
      data-slot="empty"
      initial={{ opacity: 0, y: 8, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        y: spring,
        scale: spring,
        opacity: opacityTransition,
      }}
      className={cn(
        "flex w-full min-w-0 flex-1 flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-border/80 bg-muted/20 p-10 text-center text-balance backdrop-blur-sm",
        className
      )}
      {...(props as React.ComponentProps<typeof motion.div>)}
    />
  )
}

function EmptyHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-header"
      className={cn("flex max-w-sm flex-col items-center gap-2", className)}
      {...props}
    />
  )
}

const emptyMediaVariants = cva(
  "mb-2 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "flex size-11 shrink-0 items-center justify-center rounded-2xl border border-border/70 bg-background/85 text-foreground shadow-xs backdrop-blur-md [&_svg:not([class*='size-'])]:size-5",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function EmptyMedia({
  className,
  variant = "default",
  disableMotion = false,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof emptyMediaVariants> & { disableMotion?: boolean }) {
  const { disabled: globalDisabled } = useVelvetMotion()
  const isStatic = disableMotion || globalDisabled
  const spring = useVelvetSpring("gentle")

  if (isStatic) {
    return (
      <div
        data-slot="empty-icon"
        data-variant={variant}
        className={cn(emptyMediaVariants({ variant, className }))}
        {...props}
      />
    )
  }

  return (
    <motion.div
      data-slot="empty-icon"
      data-variant={variant}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={spring}
      className={cn(emptyMediaVariants({ variant, className }))}
      {...(props as React.ComponentProps<typeof motion.div>)}
    />
  )
}

function EmptyTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-title"
      className={cn(
        "font-heading text-lg font-medium tracking-tight",
        className
      )}
      {...props}
    />
  )
}

function EmptyDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-description"
      className={cn(
        "text-sm/relaxed text-muted-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary",
        className
      )}
      {...props}
    />
  )
}

function EmptyContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-content"
      className={cn(
        "flex w-full max-w-sm min-w-0 flex-col items-center gap-4 text-sm text-balance",
        className
      )}
      {...props}
    />
  )
}

export {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
  EmptyMedia,
}
