"use client"

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { motion } from "motion/react"

import {
  useVelvetLayoutEnabled,
  useVelvetMotion,
  useVelvetSpring,
} from "@/lib/motion"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-3xl border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap backdrop-blur-md transition-[color,background-color,border-color,box-shadow] duration-200 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default:
          "bg-primary/92 text-primary-foreground [a]:hover:bg-primary/80",
        secondary:
          "bg-secondary/85 text-secondary-foreground [a]:hover:bg-secondary/80",
        destructive:
          "bg-destructive/12 text-destructive focus-visible:ring-destructive/20 dark:bg-destructive/22 dark:focus-visible:ring-destructive/40 [a]:hover:bg-destructive/20",
        outline:
          "border-border/80 bg-background/70 text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground",
        ghost:
          "backdrop-blur-none hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",
        link: "backdrop-blur-none text-primary underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends useRender.ComponentProps<"span">,
    VariantProps<typeof badgeVariants> {
  disableMotion?: boolean
}

function Badge({
  className,
  variant = "default",
  disableMotion = false,
  render,
  ...props
}: BadgeProps) {
  const { disabled: globalDisabled } = useVelvetMotion()
  const layoutEnabled = useVelvetLayoutEnabled(disableMotion)
  const gentle = useVelvetSpring("gentle")
  const isStatic = disableMotion || globalDisabled

  const isInteractive = Boolean(props.onClick || render)

  const defaultRender = React.useMemo(() => {
    if (render) return render
    if (isStatic) return undefined
    return (
      <motion.span
        layout={layoutEnabled}
        initial={{ opacity: 0, scale: 0.45 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.45 }}
        whileTap={isInteractive ? { scale: 1.06 } : undefined}
        transition={gentle}
      />
    )
  }, [render, isStatic, isInteractive, layoutEnabled, gentle])

  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render: defaultRender,
    state: {
      slot: "badge",
      variant,
    },
  })
}

export { Badge, badgeVariants }
