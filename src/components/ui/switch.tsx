"use client"

import * as React from "react"
import { Switch as SwitchPrimitive } from "@base-ui/react/switch"
import { motion, useMotionValue, useSpring } from "motion/react"

import {
  isTouchPointer,
  useVelvetMotion,
  useVelvetSpring,
  velvetSprings,
} from "@/lib/motion"
import { cn } from "@/lib/utils"

export interface SwitchProps extends SwitchPrimitive.Root.Props {
  size?: "sm" | "default"
  disableMotion?: boolean
}

function Switch({
  className,
  size = "default",
  disableMotion = false,
  disabled,
  checked: controlledChecked,
  defaultChecked = false,
  onCheckedChange,
  onPointerDown,
  onClick,
  ...props
}: SwitchProps) {
  const { timeScale, disabled: globalDisabled } = useVelvetMotion()
  const gentle = useVelvetSpring("gentle")
  const isStatic = disableMotion || globalDisabled || Boolean(disabled)

  const [uncontrolledChecked, setUncontrolledChecked] =
    React.useState(defaultChecked)
  const isControlled = controlledChecked !== undefined
  const isChecked = isControlled ? controlledChecked : uncontrolledChecked

  const [isPressed, setIsPressed] = React.useState(false)
  const [isDragging, setIsDragging] = React.useState(false)

  // Travel distance inside the track:
  // default: w-11 (44px) - border-2 (4px) - thumb w-6 (24px) = 16px
  // sm:      w-7  (28px) - border-2 (4px) - thumb w-4 (16px) = 8px
  const travel = size === "sm" ? 8 : 16

  const springConfig = React.useMemo(() => {
    const base = velvetSprings.gentle
    if (isStatic) return { stiffness: 1000, damping: 100, mass: 0.1 }
    return {
      stiffness: base.stiffness * timeScale * timeScale,
      damping: base.damping * timeScale,
      mass: base.mass,
    }
  }, [isStatic, timeScale])

  const rawX = useMotionValue(isChecked ? travel : 0)
  const thumbX = useSpring(rawX, springConfig)

  const dragStartRef = React.useRef<{
    clientX: number
    startThumbX: number
    didDrag: boolean
    latestX: number
    isTouch: boolean
    pointerId: number
    downTime: number
  } | null>(null)
  const suppressNextClickRef = React.useRef(false)
  const touchPulseTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  )

  React.useEffect(() => {
    return () => {
      if (touchPulseTimerRef.current !== null) {
        clearTimeout(touchPulseTimerRef.current)
      }
    }
  }, [])

  React.useEffect(() => {
    if (!isDragging) {
      rawX.set(isChecked ? travel : 0)
    }
  }, [isChecked, travel, isDragging, rawX])

  const commitChecked = React.useCallback(
    (next: boolean, eventDetails?: Parameters<NonNullable<SwitchPrimitive.Root.Props["onCheckedChange"]>>[1]) => {
      if (!isControlled) {
        setUncontrolledChecked(next)
      }
      onCheckedChange?.(
        next,
        (eventDetails ?? {
          reason: "none",
          event: new Event("change"),
          cancel: () => {},
          allowPropagation: () => {},
          isCanceled: false,
          isPropagationAllowed: true,
        }) as Parameters<NonNullable<SwitchPrimitive.Root.Props["onCheckedChange"]>>[1]
      )
    },
    [isControlled, onCheckedChange]
  )

  React.useEffect(() => {
    if (disabled) return

    const handleMove = (e: PointerEvent) => {
      const drag = dragStartRef.current
      if (!drag || e.pointerId !== drag.pointerId) return
      const dx = e.clientX - drag.clientX
      if (Math.abs(dx) > 3) {
        drag.didDrag = true
        setIsDragging(true)
      }
      if (drag.didDrag) {
        const unclamped = drag.startThumbX + dx
        // Strictly bounded asymptotic rubber-band (max ±2px past track ends)
        const maxOvershoot = 2
        const clamped =
          unclamped < 0
            ? -maxOvershoot * Math.tanh(Math.abs(unclamped) / 24)
            : unclamped > travel
              ? travel + maxOvershoot * Math.tanh((unclamped - travel) / 24)
              : unclamped
        drag.latestX = clamped
        rawX.set(clamped)
      }
    }

    const handleUp = (e: PointerEvent) => {
      const drag = dragStartRef.current
      if (!drag || e.pointerId !== drag.pointerId) return
      dragStartRef.current = null

      const isCancel = e.type === "pointercancel"

      if (drag.didDrag) {
        setIsPressed(false)
        setIsDragging(false)
        suppressNextClickRef.current = true
        const nextChecked = drag.latestX >= travel / 2
        if (nextChecked !== isChecked) {
          commitChecked(nextChecked)
        } else {
          rawX.set(isChecked ? travel : 0)
        }
        // Reset click suppression on next tick
        requestAnimationFrame(() => {
          suppressNextClickRef.current = false
        })
        return
      }

      if (drag.isTouch && !isCancel) {
        const minPulseMs = Math.round(95 / Math.max(0.25, timeScale))
        const remaining = minPulseMs - (performance.now() - drag.downTime)
        if (remaining > 16) {
          if (touchPulseTimerRef.current !== null) {
            clearTimeout(touchPulseTimerRef.current)
          }
          touchPulseTimerRef.current = setTimeout(() => {
            touchPulseTimerRef.current = null
            if (!dragStartRef.current) {
              setIsPressed(false)
            }
          }, Math.round(remaining))
          return
        }
      }

      setIsPressed(false)
    }

    window.addEventListener("pointermove", handleMove, { passive: true })
    window.addEventListener("pointerup", handleUp)
    window.addEventListener("pointercancel", handleUp)
    return () => {
      window.removeEventListener("pointermove", handleMove)
      window.removeEventListener("pointerup", handleUp)
      window.removeEventListener("pointercancel", handleUp)
    }
  }, [disabled, travel, isChecked, rawX, commitChecked, timeScale])

  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      disabled={disabled}
      checked={isChecked}
      onCheckedChange={(next, details) => {
        if (suppressNextClickRef.current) return
        commitChecked(next, details)
      }}
      onPointerDown={(e) => {
        if (!disabled) {
          const touch = isTouchPointer(e)
          if (!touch) {
            e.preventDefault()
          }
          if (touchPulseTimerRef.current !== null) {
            clearTimeout(touchPulseTimerRef.current)
            touchPulseTimerRef.current = null
          }
          setIsPressed(true)
          const startThumbX = isChecked ? travel : 0
          dragStartRef.current = {
            clientX: e.clientX,
            startThumbX,
            didDrag: false,
            latestX: startThumbX,
            isTouch: touch,
            pointerId: e.pointerId,
            downTime: performance.now(),
          }
        }
        onPointerDown?.(e)
      }}
      onClick={(e) => {
        if (suppressNextClickRef.current) {
          e.preventDefault()
          e.stopPropagation()
          return
        }
        onClick?.(e)
      }}
      className={cn(
        "peer group/switch relative inline-flex shrink-0 cursor-pointer touch-none items-center justify-start rounded-full border-2 backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-200 outline-none select-none group-has-[:focus-visible]/field-label:ring-0 after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-[size=default]:h-5 data-[size=default]:w-11 data-[size=sm]:h-4 data-[size=sm]:w-7 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 data-checked:border-primary data-checked:bg-primary/92 group-has-[:focus-visible]/field-label:data-checked:border-primary data-unchecked:border-transparent data-unchecked:bg-input/85 group-has-[:focus-visible]/field-label:data-unchecked:border-transparent data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        render={
          <motion.span
            style={isStatic ? { x: isChecked ? travel : 0 } : { x: thumbX }}
            animate={
              isStatic
                ? undefined
                : isPressed
                  ? {
                      scaleX: 1.24,
                      scaleY: 1.14,
                      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.22)",
                    }
                  : {
                      scaleX: 1,
                      scaleY: 1,
                      boxShadow: "0 1px 3px rgba(0, 0, 0, 0.14)",
                    }
            }
            transition={gentle}
          />
        }
        className="pointer-events-none block rounded-full bg-background/95 ring-1 ring-black/5 backdrop-blur-sm not-dark:bg-clip-padding group-data-[size=default]/switch:h-4 group-data-[size=default]/switch:w-6 group-data-[size=sm]/switch:h-3 group-data-[size=sm]/switch:w-4 dark:ring-white/15 dark:data-checked:bg-primary-foreground dark:data-unchecked:bg-foreground"
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
