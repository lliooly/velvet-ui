"use client"

import * as React from "react"
import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group"
import { motion } from "motion/react"

import {
  useLiquidInteraction,
  useVelvetMotion,
  useVelvetSpring,
} from "@/lib/motion"
import { cn } from "@/lib/utils"

function RadioGroup({ className, ...props }: RadioGroupPrimitive.Props) {
  return (
    <RadioGroupPrimitive
      data-slot="radio-group"
      className={cn("grid w-full gap-3", className)}
      {...props}
    />
  )
}

export interface RadioGroupItemProps extends RadioPrimitive.Root.Props {
  disableMotion?: boolean
}

function RadioGroupItem({
  className,
  disableMotion = false,
  disabled,
  ...props
}: RadioGroupItemProps) {
  const { disabled: globalDisabled } = useVelvetMotion()
  const gentle = useVelvetSpring("gentle")

  const isStatic = disableMotion || globalDisabled || Boolean(disabled)

  return (
    <RadioPrimitive.Root
      data-slot="radio-group-item"
      disabled={disabled}
      render={
        isStatic ? undefined : (
          <motion.span
            whileTap={{ scale: 1.12 }}
            transition={gentle}
          />
        )
      }
      className={cn(
        "group/radio-group-item peer relative flex aspect-square size-4 shrink-0 cursor-pointer items-center justify-center rounded-full border border-transparent bg-input/90 transition-[background-color,border-color,box-shadow] duration-200 outline-none group-has-[:focus-visible]/field-label:border-transparent group-has-[:focus-visible]/field-label:ring-0 after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 data-checked:bg-primary data-checked:text-primary-foreground dark:data-checked:bg-primary",
        className
      )}
      {...props}
    >
      <RadioPrimitive.Indicator
        data-slot="radio-group-indicator"
        keepMounted
        className="flex size-4 items-center justify-center"
        render={(indicatorProps, state) => (
          <span {...indicatorProps}>
            <motion.span
              initial={false}
              animate={{
                scale: state.checked ? 1 : 0,
                opacity: state.checked ? 1 : 0,
              }}
              transition={isStatic ? { duration: 0 } : gentle}
              className="size-2 rounded-full bg-primary-foreground dark:size-2.5"
            />
          </span>
        )}
      />
    </RadioPrimitive.Root>
  )
}

export interface RadioGroupCardProps extends React.ComponentProps<"label"> {
  disableMotion?: boolean
}

/**
 * Interactive frosted-glass card wrapper for a full clickable RadioGroup option:
 * lifts on press, drags magnetically with mouse/touch, and renders pointer-following frosted sheen.
 */
function RadioGroupCard({
  className,
  children,
  disableMotion = false,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  ...props
}: RadioGroupCardProps) {
  const { isStatic, motionStyle, sheenStyle, handlers } = useLiquidInteraction({
    disabled: disableMotion,
    pressScale: 1.028,
    maxDrag: 8,
    dragFactor: 0.16,
    sheenSize: 160,
    sheenOpacity: 0.22,
  })

  return (
    <motion.label
      data-slot="radio-group-card"
      style={motionStyle}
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
      className={cn(
        "relative flex cursor-pointer items-start gap-3 overflow-hidden rounded-2xl border border-border/80 bg-background/70 p-3.5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.18)] backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-200 select-none hover:bg-muted/45 has-data-checked:border-primary/40 has-data-checked:bg-primary/[0.04]",
        className
      )}
      {...(props as React.ComponentProps<typeof motion.label>)}
    >
      {!isStatic ? (
        <motion.span
          aria-hidden="true"
          style={sheenStyle}
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
        />
      ) : null}
      <div className="relative z-10 flex w-full items-start gap-3">
        {children}
      </div>
    </motion.label>
  )
}

export { RadioGroup, RadioGroupItem, RadioGroupCard }
