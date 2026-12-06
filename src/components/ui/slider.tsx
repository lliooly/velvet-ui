"use client"

import * as React from "react"
import { Slider as SliderPrimitive } from "@base-ui/react/slider"
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "motion/react"

import { useVelvetMotion, useVelvetSpring, velvetSprings } from "@/lib/motion"
import { cn } from "@/lib/utils"

export interface SliderProps extends SliderPrimitive.Root.Props {
  disableMotion?: boolean
  /** Show floating frosted value tooltip above the thumb on hover/drag */
  showValueTooltip?: boolean
  /** Custom formatter for the thumb value tooltip */
  formatValue?: (value: number) => React.ReactNode
}

function LiquidThumb({
  value,
  isStatic,
  showValueTooltip,
  formatValue,
}: {
  value: number
  isStatic: boolean
  showValueTooltip: boolean
  formatValue?: (value: number) => React.ReactNode
}) {
  const { timeScale } = useVelvetMotion()
  const gentle = useVelvetSpring("gentle")
  const [hovered, setHovered] = React.useState(false)
  const [dragging, setDragging] = React.useState(false)

  // Slightly lower damping for liquid droplet stretch + overshoot settle
  const liquidSpring = React.useMemo(() => {
    const base = velvetSprings.gentle
    if (isStatic) return { stiffness: 1000, damping: 100, mass: 0.1 }
    return {
      stiffness: base.stiffness * 1.1 * timeScale * timeScale,
      damping: 12.5 * timeScale,
      mass: 0.9,
    }
  }, [isStatic, timeScale])

  const rawScaleX = useMotionValue(1)
  const rawScaleY = useMotionValue(1)
  const scaleX = useSpring(rawScaleX, liquidSpring)
  const scaleY = useSpring(rawScaleY, liquidSpring)

  const lastClientXRef = React.useRef<number | null>(null)
  const idleTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    if (!dragging || isStatic) return

    const handleMove = (e: PointerEvent) => {
      if (lastClientXRef.current !== null) {
        const vx = Math.abs(e.clientX - lastClientXRef.current)
        const stretch = Math.min(0.32, vx * 0.018)
        rawScaleX.set(1.24 + stretch)
        rawScaleY.set(Math.max(0.92, 1.16 - stretch * 0.45))

        if (idleTimerRef.current) clearTimeout(idleTimerRef.current)
        idleTimerRef.current = setTimeout(() => {
          rawScaleX.set(1.22)
          rawScaleY.set(1.18)
        }, 70)
      }
      lastClientXRef.current = e.clientX
    }

    const handleUp = () => {
      setDragging(false)
      lastClientXRef.current = null
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current)
      rawScaleX.set(1)
      rawScaleY.set(1)
    }

    window.addEventListener("pointermove", handleMove, { passive: true })
    window.addEventListener("pointerup", handleUp)
    window.addEventListener("pointercancel", handleUp)
    return () => {
      window.removeEventListener("pointermove", handleMove)
      window.removeEventListener("pointerup", handleUp)
      window.removeEventListener("pointercancel", handleUp)
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current)
    }
  }, [dragging, isStatic, rawScaleX, rawScaleY])

  const showBubble = showValueTooltip && (hovered || dragging)

  return (
    <SliderPrimitive.Thumb
      data-slot="slider-thumb"
      onPointerEnter={() => {
        setHovered(true)
        if (!isStatic && !dragging) {
          rawScaleX.set(1.12)
          rawScaleY.set(1.12)
        }
      }}
      onPointerLeave={() => {
        setHovered(false)
        if (!isStatic && !dragging) {
          rawScaleX.set(1)
          rawScaleY.set(1)
        }
      }}
      onPointerDown={(e) => {
        setDragging(true)
        lastClientXRef.current = e.clientX
        if (!isStatic) {
          rawScaleX.set(1.24)
          rawScaleY.set(1.16)
        }
      }}
      className="group/thumb relative flex h-4 w-6 shrink-0 items-center justify-center rounded-full outline-none select-none disabled:pointer-events-none disabled:opacity-50 data-vertical:h-6 data-vertical:w-4"
    >
      {/* Floating frosted value bubble */}
      <AnimatePresence>
        {showBubble ? (
          <motion.span
            initial={isStatic ? false : { opacity: 0, y: 6, scale: 0.78 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={isStatic ? undefined : { opacity: 0, y: 5, scale: 0.8 }}
            transition={isStatic ? { duration: 0 } : gentle}
            className="pointer-events-none absolute -top-9 left-1/2 z-20 -translate-x-1/2 rounded-full border border-border/80 bg-popover/85 px-2 py-0.5 font-mono text-[11px] font-medium whitespace-nowrap text-popover-foreground shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2),0_4px_12px_rgba(0,0,0,0.12)] tabular-nums backdrop-blur-md"
          >
            {formatValue ? formatValue(value) : value}
          </motion.span>
        ) : null}
      </AnimatePresence>

      {/* Deformable liquid glass thumb pill */}
      <motion.span
        style={isStatic ? undefined : { scaleX, scaleY }}
        className="block size-full rounded-full bg-white/95 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.9),0_2px_8px_rgba(0,0,0,0.16)] ring-1 ring-black/10 backdrop-blur-sm transition-shadow duration-200 not-dark:bg-clip-padding group-hover/thumb:ring-4 group-hover/thumb:ring-ring/30 group-focus-visible/thumb:ring-4 group-focus-visible/thumb:ring-ring/30"
      />
    </SliderPrimitive.Thumb>
  )
}

function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  onValueChange,
  disableMotion = false,
  showValueTooltip = true,
  formatValue,
  disabled,
  ...props
}: SliderProps) {
  const { disabled: globalDisabled } = useVelvetMotion()
  const isStatic = disableMotion || globalDisabled || Boolean(disabled)

  const normalize = (v: unknown): number[] => {
    if (Array.isArray(v)) return v.map(Number)
    if (typeof v === "number") return [v]
    return [min]
  }

  const [uncontrolledValues, setUncontrolledValues] = React.useState<number[]>(
    () => normalize(defaultValue ?? min)
  )

  const currentValues =
    value !== undefined ? normalize(value) : uncontrolledValues

  return (
    <SliderPrimitive.Root
      className={cn("data-horizontal:w-full data-vertical:h-full", className)}
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      disabled={disabled}
      thumbAlignment="edge"
      onValueChange={(nextValue, details) => {
        if (value === undefined) {
          setUncontrolledValues(normalize(nextValue))
        }
        onValueChange?.(nextValue, details)
      }}
      {...props}
    >
      <SliderPrimitive.Control className="relative flex w-full cursor-pointer touch-none items-center py-2 select-none data-disabled:cursor-not-allowed data-disabled:opacity-50 data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-col data-vertical:px-2 data-vertical:py-0">
        <SliderPrimitive.Track
          data-slot="slider-track"
          className="relative grow overflow-hidden rounded-full bg-input/90 backdrop-blur-sm select-none data-horizontal:h-2 data-horizontal:w-full data-vertical:h-full data-vertical:w-2"
        >
          <SliderPrimitive.Indicator
            data-slot="slider-range"
            className="bg-primary select-none data-horizontal:h-full data-vertical:w-full"
          />
        </SliderPrimitive.Track>
        {currentValues.map((thumbVal, index) => (
          <LiquidThumb
            key={index}
            value={thumbVal}
            isStatic={isStatic}
            showValueTooltip={showValueTooltip}
            formatValue={formatValue}
          />
        ))}
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}

export { Slider }
