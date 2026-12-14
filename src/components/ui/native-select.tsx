"use client"

import * as React from "react"
import { ChevronDownIcon } from "lucide-react"
import { motion, useAnimate, useMotionValue, useSpring } from "motion/react"

import { useTapSafeTrigger, useVelvetMotion, velvetSprings } from "@/lib/motion"
import { cn } from "@/lib/utils"

type NativeSelectProps = Omit<React.ComponentProps<"select">, "size"> & {
  size?: "sm" | "default"
  disableMotion?: boolean
}

function NativeSelect({
  className,
  size = "default",
  disableMotion = false,
  disabled,
  onPointerDown,
  "aria-invalid": ariaInvalid,
  ...props
}: NativeSelectProps) {
  const { disabled: globalDisabled, timeScale } = useVelvetMotion()
  const isStatic = disableMotion || globalDisabled || Boolean(disabled)
  const [scope, animate] = useAnimate()

  const springConfig = React.useMemo(() => {
    const base = velvetSprings.gentle
    if (isStatic) return { stiffness: 1000, damping: 100, mass: 0.1 }
    return {
      stiffness: base.stiffness * timeScale * timeScale,
      damping: base.damping * timeScale,
      mass: base.mass,
    }
  }, [isStatic, timeScale])

  const rawScale = useMotionValue(1)
  const scale = useSpring(rawScale, springConfig)
  const pulseTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    return () => {
      if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current)
    }
  }, [])

  const isInvalid = ariaInvalid === true || ariaInvalid === "true"
  const prevInvalidRef = React.useRef(isInvalid)

  React.useEffect(() => {
    const justBecameInvalid = isInvalid && !prevInvalidRef.current
    prevInvalidRef.current = isInvalid

    if (justBecameInvalid && !isStatic && scope.current) {
      animate(
        scope.current,
        { x: [0, -5, 5, -3, 3, 0] },
        {
          duration: 0.34 / Math.max(timeScale, 0.1),
          ease: "easeInOut",
        }
      )
    }
  }, [isInvalid, isStatic, animate, scope, timeScale])

  const triggerSelectPulse = React.useCallback(() => {
    if (isStatic) return
    rawScale.set(1.022)
    if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current)
    pulseTimerRef.current = setTimeout(() => {
      rawScale.set(1)
    }, Math.round(115 / Math.max(0.25, timeScale)))
  }, [isStatic, rawScale, timeScale])

  const handleTapSafePulse = useTapSafeTrigger(triggerSelectPulse)

  const handlePointerDown = (e: React.PointerEvent<HTMLSelectElement>) => {
    if (!isStatic) {
      handleTapSafePulse(e)
    }
    onPointerDown?.(e)
  }

  return (
    <motion.div
      ref={scope}
      style={isStatic ? undefined : { scale }}
      className={cn(
        "group/native-select relative w-fit has-[select:disabled]:opacity-50",
        className
      )}
      data-slot="native-select-wrapper"
      data-size={size}
    >
      <select
        data-slot="native-select"
        data-size={size}
        disabled={disabled}
        aria-invalid={ariaInvalid}
        onPointerDown={handlePointerDown}
        className="h-9 w-full min-w-0 cursor-pointer appearance-none rounded-3xl border border-transparent bg-input/55 py-1 pr-8.5 pl-3.5 text-sm backdrop-blur-md transition-[color,box-shadow,background-color,border-color] duration-200 outline-none select-none selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground hover:bg-input/70 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 disabled:pointer-events-none disabled:cursor-not-allowed aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-[size=sm]:h-8 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40"
        {...props}
      />
      <ChevronDownIcon
        className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground select-none"
        aria-hidden="true"
        data-slot="native-select-icon"
      />
    </motion.div>
  )
}

function NativeSelectOption({
  className,
  ...props
}: React.ComponentProps<"option">) {
  return (
    <option
      data-slot="native-select-option"
      className={cn("bg-[Canvas] text-[CanvasText]", className)}
      {...props}
    />
  )
}

function NativeSelectOptGroup({
  className,
  ...props
}: React.ComponentProps<"optgroup">) {
  return (
    <optgroup
      data-slot="native-select-optgroup"
      className={cn("bg-[Canvas] text-[CanvasText]", className)}
      {...props}
    />
  )
}

export { NativeSelect, NativeSelectOptGroup, NativeSelectOption }
