"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { motion } from "motion/react"

import {
  useVelvetLayoutEnabled,
  useVelvetMotion,
  useVelvetSpring,
  useVelvetTransition,
  velvetDuration,
  velvetEase,
} from "@/lib/motion"
import { cn } from "@/lib/utils"

const alertVariants = cva(
  "group/alert relative grid w-full origin-center gap-0.5 rounded-3xl border px-4 py-3.5 text-left text-sm backdrop-blur-md has-data-[slot=alert-action]:relative has-data-[slot=alert-action]:pr-18 has-[>svg]:grid-cols-[auto_1fr] has-[>svg]:gap-x-3 *:[svg]:row-span-2 *:[svg]:translate-y-0.5 *:[svg]:text-current *:[svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "border-border/80 bg-card/90 text-card-foreground dark:bg-card/85",
        destructive:
          "border-destructive/35 bg-destructive/5 text-destructive *:data-[slot=alert-description]:text-destructive/90 *:[svg]:text-current dark:bg-destructive/10",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Alert({
  className,
  variant,
  disableMotion = false,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof alertVariants> & { disableMotion?: boolean }) {
  const { disabled: globalDisabled } = useVelvetMotion()
  const isStatic = disableMotion || globalDisabled
  const layoutEnabled = useVelvetLayoutEnabled(isStatic)
  const spring = useVelvetSpring("gentle")
  const opacityTransition = useVelvetTransition({
    duration: velvetDuration.fast,
    ease: velvetEase,
  })

  if (isStatic) {
    return (
      <div
        data-slot="alert"
        role="alert"
        className={cn(alertVariants({ variant }), className)}
        {...props}
      />
    )
  }

  return (
    <motion.div
      data-slot="alert"
      role="alert"
      layout={layoutEnabled ? "position" : false}
      initial={{ opacity: 0, scale: 0.86, filter: "blur(4px)" }}
      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
      exit={{ opacity: 0, scale: 0.84, filter: "blur(4px)" }}
      transition={{
        layout: spring,
        scale: spring,
        opacity: opacityTransition,
        filter: opacityTransition,
      }}
      className={cn(alertVariants({ variant }), className)}
      {...(props as React.ComponentProps<typeof motion.div>)}
    />
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn(
        "font-medium group-has-[>svg]/alert:col-start-2 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground",
        className
      )}
      {...props}
    />
  )
}

function AlertDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "text-sm text-balance text-muted-foreground md:text-pretty [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4",
        className
      )}
      {...props}
    />
  )
}

function AlertAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-action"
      className={cn("absolute top-3 right-3", className)}
      {...props}
    />
  )
}

export { Alert, AlertTitle, AlertDescription, AlertAction }
