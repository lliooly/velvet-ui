"use client"

import * as React from "react"
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { cva, type VariantProps } from "class-variance-authority"
import { motion } from "motion/react"

import { useLiquidInteraction } from "@/lib/motion"
import { cn } from "@/lib/utils"

const toggleVariants = cva(
  "group/toggle relative inline-flex cursor-pointer items-center justify-center gap-1 overflow-hidden rounded-3xl text-sm font-medium whitespace-nowrap backdrop-blur-md transition-[color,background-color,border-color,box-shadow] duration-200 outline-none select-none hover:bg-muted/70 hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/30 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 aria-pressed:bg-muted dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline:
          "border border-input/85 bg-background/70 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.16)] hover:bg-muted/70",
      },
      size: {
        default:
          "h-9 min-w-9 px-3 has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5",
        sm: "h-8 min-w-8 px-3 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        lg: "h-10 min-w-10 px-4 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ToggleProps
  extends TogglePrimitive.Props,
    VariantProps<typeof toggleVariants> {
  disableMotion?: boolean
}

function Toggle({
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
}: ToggleProps) {
  const { isStatic, motionStyle, sheenStyle, handlers } = useLiquidInteraction({
    disabled: disableMotion || Boolean(disabled),
    pressScale: 1.05,
    maxDrag: 8,
    dragFactor: 0.2,
    sheenSize: 100,
    sheenOpacity: 0.22,
  })

  const motionRender = React.useMemo(() => {
    if (render) return render
    if (isStatic) return undefined
    return <motion.button style={motionStyle} />
  }, [render, isStatic, motionStyle])

  return (
    <TogglePrimitive
      data-slot="toggle"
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
      className={cn(toggleVariants({ variant, size, className }))}
      {...props}
    >
      {!isStatic && !render ? (
        <motion.span
          aria-hidden="true"
          style={sheenStyle}
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
        />
      ) : null}
      <span className="relative z-10 inline-flex items-center justify-center gap-1">
        {children}
      </span>
    </TogglePrimitive>
  )
}

export { Toggle, toggleVariants }
