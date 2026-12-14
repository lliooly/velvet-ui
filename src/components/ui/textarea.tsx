"use client"

import * as React from "react"
import { motion, useMotionValue, useSpring } from "motion/react"

import {
  useTapSafeTrigger,
  useVelvetMotion,
  useVelvetTransition,
  velvetEase,
  velvetSprings,
} from "@/lib/motion"
import { cn } from "@/lib/utils"

export interface TextareaProps extends React.ComponentProps<"textarea"> {
  disableMotion?: boolean
}

function Textarea({
  className,
  disableMotion = false,
  disabled,
  onPointerDown,
  ...props
}: TextareaProps) {
  const { timeScale, disabled: globalDisabled } = useVelvetMotion()
  const shakeTransition = useVelvetTransition({
    duration: 0.36,
    ease: velvetEase,
  })
  const isStatic = disableMotion || globalDisabled || Boolean(disabled)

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

  const triggerClickPulse = React.useCallback(() => {
    if (isStatic) return
    rawScale.set(1.02)
    if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current)
    pulseTimerRef.current = setTimeout(() => {
      rawScale.set(1)
    }, Math.round(115 / Math.max(0.25, timeScale)))
  }, [isStatic, rawScale, timeScale])

  const handleTapSafePulse = useTapSafeTrigger(triggerClickPulse)

  const isInvalid =
    props["aria-invalid"] === true || props["aria-invalid"] === "true"

  const [shakeCount, setShakeCount] = React.useState(0)
  const prevInvalidRef = React.useRef(isInvalid)

  React.useEffect(() => {
    if (isInvalid && !prevInvalidRef.current && !isStatic) {
      setShakeCount((c) => c + 1)
    }
    prevInvalidRef.current = isInvalid
  }, [isInvalid, isStatic])

  const classes = cn(
    "flex field-sizing-content min-h-16 w-full resize-none rounded-2xl border border-transparent bg-input/50 px-3 py-3 text-base backdrop-blur-md transition-[color,box-shadow,background-color,border-color] duration-200 outline-none placeholder:text-muted-foreground hover:bg-input/65 focus-visible:border-ring focus-visible:bg-background/85 focus-visible:ring-3 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
    className
  )

  if (isStatic) {
    return (
      <textarea
        data-slot="textarea"
        disabled={disabled}
        onPointerDown={onPointerDown}
        className={classes}
        {...props}
      />
    )
  }

  return (
    <motion.textarea
      key={shakeCount}
      data-slot="textarea"
      disabled={disabled}
      style={{ scale }}
      onPointerDown={(e) => {
        handleTapSafePulse(e)
        onPointerDown?.(e)
      }}
      initial={shakeCount > 0 ? { x: 0 } : false}
      animate={shakeCount > 0 ? { x: [0, -4, 4, -2.5, 2.5, 0] } : { x: 0 }}
      transition={shakeTransition}
      className={classes}
      {...(props as React.ComponentProps<typeof motion.textarea>)}
    />
  )
}

export { Textarea }
