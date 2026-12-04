"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { motion } from "motion/react"

import { useLiquidInteraction } from "@/lib/motion"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button relative inline-flex shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-4xl border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap backdrop-blur-md transition-[color,background-color,border-color,box-shadow,opacity] duration-200 outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary/92 text-primary-foreground shadow-[inset_0_1px_0_0_rgba(255,255,255,0.22),0_1px_2px_rgba(0,0,0,0.08)] hover:bg-primary",
        outline:
          "border-border/80 bg-background/70 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.18)] hover:bg-muted/70 hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:bg-input/25 dark:hover:bg-input/40",
        secondary:
          "bg-secondary/80 text-secondary-foreground shadow-[inset_0_1px_0_0_rgba(255,255,255,0.16)] hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "backdrop-blur-none hover:bg-muted/70 hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive/12 text-destructive shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12)] hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/22 dark:hover:bg-destructive/32 dark:focus-visible:ring-destructive/40",
        link: "backdrop-blur-none text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-9 gap-1.5 px-3 has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5",
        xs: "h-6 gap-1 px-2.5 text-xs has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1 px-3 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        lg: "h-10 gap-1.5 px-4 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        icon: "size-9",
        "icon-xs": "size-6 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends ButtonPrimitive.Props,
    VariantProps<typeof buttonVariants> {
  /** Disable Liquid Glass press/drag/sheen animation for this button */
  disableMotion?: boolean
}

function Button({
  className,
  variant = "default",
  size = "default",
  disableMotion = false,
  disabled,
  render,
  children,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  ...props
}: ButtonProps) {
  const isCompact =
    size === "xs" ||
    size === "icon-xs" ||
    size === "icon-sm" ||
    size === "icon"

  const isDisabledMotion = disableMotion || Boolean(disabled) || variant === "link"

  const { isStatic, motionStyle, sheenStyle, handlers } = useLiquidInteraction({
    disabled: isDisabledMotion,
    pressScale: isCompact ? 1.07 : 1.045,
    maxDrag: isCompact ? 7 : 10,
    dragFactor: 0.2,
    sheenSize: isCompact ? 72 : 120,
    sheenOpacity: variant === "default" ? 0.26 : 0.2,
  })

  const motionRender = React.useMemo(() => {
    if (render) return render
    if (isStatic) return undefined
    return <motion.button style={motionStyle} />
  }, [render, isStatic, motionStyle])

  return (
    <ButtonPrimitive
      data-slot="button"
      disabled={disabled}
      render={motionRender}
      onPointerEnter={(e) => {
        handlers.onPointerEnter(e)
        onPointerEnter?.(e)
      }}
      onPointerMove={(e) => {
        handlers.onPointerMove(e)
        onPointerMove?.(e)
      }}
      onPointerLeave={(e) => {
        handlers.onPointerLeave()
        onPointerLeave?.(e)
      }}
      onPointerDown={(e) => {
        handlers.onPointerDown(e)
        onPointerDown?.(e)
      }}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {!isStatic && !render ? (
        <motion.span
          aria-hidden="true"
          style={sheenStyle}
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
        />
      ) : null}
      <span className="relative z-10 inline-flex items-center justify-center gap-[inherit]">
        {children}
      </span>
    </ButtonPrimitive>
  )
}

export { Button, buttonVariants }
