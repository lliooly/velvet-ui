"use client"

import * as React from "react"
import { OTPInput, OTPInputContext } from "input-otp"
import { MinusIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import {
  useVelvetMotion,
  useVelvetSpring,
} from "@/lib/motion"
import { cn } from "@/lib/utils"

function InputOTP({
  className,
  containerClassName,
  ...props
}: React.ComponentProps<typeof OTPInput> & {
  containerClassName?: string
}) {
  return (
    <OTPInput
      data-slot="input-otp"
      containerClassName={cn(
        "cn-input-otp flex items-center gap-2 has-disabled:opacity-50",
        containerClassName
      )}
      spellCheck={false}
      className={cn("disabled:cursor-not-allowed", className)}
      {...props}
    />
  )
}

function InputOTPGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-otp-group"
      className={cn(
        "flex items-center gap-1.5 rounded-3xl has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/20 dark:has-aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

function InputOTPSlot({
  index,
  className,
  disableMotion = false,
  ...props
}: React.ComponentProps<"div"> & {
  index: number
  disableMotion?: boolean
}) {
  const inputOTPContext = React.useContext(OTPInputContext)
  const { char, hasFakeCaret, isActive } = inputOTPContext?.slots[index] ?? {}
  const { disabled: globalDisabled } = useVelvetMotion()
  const isStatic = disableMotion || globalDisabled
  const spring = useVelvetSpring("gentle")

  return (
    <motion.div
      data-slot="input-otp-slot"
      data-active={isActive}
      animate={
        isStatic
          ? undefined
          : {
              scale: isActive ? 1.06 : 1,
            }
      }
      transition={spring}
      className={cn(
        "relative flex size-10 items-center justify-center rounded-2xl border border-border/80 bg-input/55 font-mono text-sm font-medium backdrop-blur-md transition-[border-color,background-color,box-shadow] duration-200 outline-none aria-invalid:border-destructive data-[active=true]:z-10 data-[active=true]:border-ring data-[active=true]:bg-background/90 data-[active=true]:ring-3 data-[active=true]:ring-ring/30 data-[active=true]:aria-invalid:ring-destructive/20 dark:data-[active=true]:aria-invalid:ring-destructive/40",
        className
      )}
      {...(props as React.ComponentProps<typeof motion.div>)}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {char ? (
          <motion.span
            key={`${index}-${char}`}
            initial={isStatic ? false : { opacity: 0, y: 6, scale: 0.65 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={isStatic ? undefined : { opacity: 0, y: -6, scale: 0.65 }}
            transition={spring}
          >
            {char}
          </motion.span>
        ) : null}
      </AnimatePresence>

      {hasFakeCaret ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <motion.div
            animate={isStatic ? undefined : { opacity: [1, 0, 1] }}
            transition={{ duration: 1, repeat: Infinity, ease: "easeInOut" }}
            className="h-4 w-px rounded-full bg-foreground"
          />
        </div>
      ) : null}
    </motion.div>
  )
}

function InputOTPSeparator({ ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-otp-separator"
      className="flex items-center text-muted-foreground [&_svg:not([class*='size-'])]:size-4"
      role="separator"
      {...props}
    >
      <MinusIcon />
    </div>
  )
}

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator }
