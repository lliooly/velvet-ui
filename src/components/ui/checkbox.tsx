"use client"

import * as React from "react"
import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { motion } from "motion/react"

import { useVelvetMotion, useVelvetSpring } from "@/lib/motion"
import { cn } from "@/lib/utils"

// Exact same 3-vertex M-L-L command structure so Motion smoothly morphs
// between indeterminate (-) and checked (✓), and draws LEFT → RIGHT!
const CHECKED_PATH = "M4.5 12.5 L9.5 17.5 L19.5 6.5"
const INDETERMINATE_PATH = "M5.5 12 L12 12 L18.5 12"

export interface CheckboxProps extends CheckboxPrimitive.Root.Props {
  disableMotion?: boolean
}

function Checkbox({
  className,
  disableMotion = false,
  disabled,
  ...props
}: CheckboxProps) {
  const { disabled: globalDisabled } = useVelvetMotion()
  const gentle = useVelvetSpring("gentle")

  const isStatic = disableMotion || globalDisabled || Boolean(disabled)

  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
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
        "peer relative flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-[5px] border border-transparent bg-input/85 backdrop-blur-sm transition-[background-color,border-color,box-shadow] duration-200 outline-none group-has-disabled/field:opacity-50 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-transparent after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 data-disabled:cursor-not-allowed data-disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 aria-invalid:aria-checked:border-primary dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground data-indeterminate:border-primary data-indeterminate:bg-primary data-indeterminate:text-primary-foreground group-has-[:focus-visible]/field-label:data-checked:border-primary dark:data-checked:bg-primary",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        keepMounted
        className="grid place-content-center text-current"
        render={(indicatorProps, state) => {
          const isVisible = state.checked || state.indeterminate
          const targetPath = state.indeterminate
            ? INDETERMINATE_PATH
            : CHECKED_PATH

          return (
            <span {...indicatorProps}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-3"
                aria-hidden="true"
              >
                <motion.path
                  initial={false}
                  animate={{
                    d: targetPath,
                    pathLength: isVisible ? 1 : 0,
                    opacity: isVisible ? 1 : 0,
                  }}
                  transition={isStatic ? { duration: 0 } : gentle}
                />
              </svg>
            </span>
          )
        }}
      />
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
