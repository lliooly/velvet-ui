"use client"

import * as React from "react"
import { Slider as SliderPrimitive } from "@base-ui/react/slider"
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "motion/react"

import {
  isTouchPointer,
  useVelvetMotion,
  useVelvetSpring,
  velvetSprings,
} from "@/lib/motion"
import { cn } from "@/lib/utils"

export interface SliderProps extends SliderPrimitive.Root.Props {
  disableMotion?: boolean
  /** Show floating frosted value tooltip above the thumb on hover/drag */
  showValueTooltip?: boolean
  /** Custom formatter for the thumb value tooltip */
  formatValue?: (value: number) => React.ReactNode
  /** Renders subtle discrete stop dots inside the track when step divides (max - min) cleanly */
  showStops?: boolean
  /** Explicit number of evenly spaced stop dots inside the track (useful with fine/continuous step values) */
  stops?: number
}

function LiquidThumb({
  value,
  isStatic,
  isActive,
  dragVelocity,
  jumpPulse,
  showValueTooltip,
  formatValue,
  onHoverChange,
}: {
  value: number
  isStatic: boolean
  isActive: boolean
  dragVelocity: number
  jumpPulse: number
  showValueTooltip: boolean
  formatValue?: (value: number) => React.ReactNode
  onHoverChange: (hovered: boolean) => void
}) {
  const { timeScale } = useVelvetMotion()
  const gentle = useVelvetSpring("gentle")
  const [hovered, setHovered] = React.useState(false)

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

  // Sync thumb deformation with active drag, hover, and live velocity
  React.useEffect(() => {
    if (isStatic) {
      rawScaleX.set(1)
      rawScaleY.set(1)
      return
    }
    if (isActive) {
      const stretch = Math.min(0.34, dragVelocity * 0.018)
      rawScaleX.set(1.24 + stretch)
      rawScaleY.set(Math.max(0.92, 1.16 - stretch * 0.45))
    } else if (hovered) {
      rawScaleX.set(1.12)
      rawScaleY.set(1.12)
    } else {
      rawScaleX.set(1)
      rawScaleY.set(1)
    }
  }, [isStatic, isActive, hovered, dragVelocity, rawScaleX, rawScaleY])

  // Trigger a liquid stretch pulse when clicking far away on the track
  React.useEffect(() => {
    if (isStatic || jumpPulse === 0) return
    rawScaleX.set(1.42)
    rawScaleY.set(0.98)
    const timer = setTimeout(() => {
      if (isActive) {
        rawScaleX.set(1.24)
        rawScaleY.set(1.16)
      } else {
        rawScaleX.set(hovered ? 1.12 : 1)
        rawScaleY.set(hovered ? 1.12 : 1)
      }
    }, Math.round(110 / Math.max(0.25, timeScale)))
    return () => clearTimeout(timer)
  }, [jumpPulse, isStatic, isActive, hovered, timeScale, rawScaleX, rawScaleY])

  const showBubble = showValueTooltip && (hovered || isActive)

  return (
    <SliderPrimitive.Thumb
      data-slot="slider-thumb"
      onPointerEnter={(e) => {
        if (isTouchPointer(e)) return
        setHovered(true)
        onHoverChange(true)
      }}
      onPointerLeave={(e) => {
        if (isTouchPointer(e)) return
        setHovered(false)
        onHoverChange(false)
      }}
      className="group/thumb relative z-10 flex h-4 w-6 shrink-0 touch-none items-center justify-center rounded-full outline-none select-none disabled:pointer-events-none disabled:opacity-50 data-vertical:h-6 data-vertical:w-4"
    >
      {/* Floating frosted value bubble */}
      <AnimatePresence>
        {showBubble ? (
          <motion.span
            initial={isStatic ? false : { opacity: 0, y: 6, scale: 0.78 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={isStatic ? undefined : { opacity: 0, y: 5, scale: 0.8 }}
            transition={isStatic ? { duration: 0 } : gentle}
            className="pointer-events-none absolute -top-9 left-1/2 z-20 -translate-x-1/2 rounded-full border border-border/80 bg-popover/85 px-2 py-0.5 font-mono text-[11px] font-medium whitespace-nowrap text-popover-foreground shadow-[0_4px_12px_rgba(0,0,0,0.12)] tabular-nums backdrop-blur-md"
          >
            {formatValue ? formatValue(value) : value}
          </motion.span>
        ) : null}
      </AnimatePresence>

      {/* Deformable frosted thumb pill */}
      <motion.span
        style={isStatic ? undefined : { scaleX, scaleY }}
        className="block size-full rounded-full bg-white/95 shadow-[0_2px_8px_rgba(0,0,0,0.16)] ring-1 ring-black/10 backdrop-blur-sm transition-shadow duration-200 not-dark:bg-clip-padding group-hover/thumb:ring-4 group-hover/thumb:ring-ring/30 group-focus-visible/thumb:ring-4 group-focus-visible/thumb:ring-ring/30"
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
  step = 1,
  onValueChange,
  disableMotion = false,
  showValueTooltip = true,
  showStops = false,
  stops,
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

  const controlRef = React.useRef<HTMLDivElement | null>(null)
  const [activeThumbIndex, setActiveThumbIndex] = React.useState<number | null>(
    null
  )
  const [dragVelocity, setDragVelocity] = React.useState(0)
  const [jumpPulses, setJumpPulses] = React.useState<Record<number, number>>({})
  const lastClientXRef = React.useRef<number | null>(null)
  const idleTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    if (activeThumbIndex === null) return

    const handleMove = (e: PointerEvent) => {
      if (lastClientXRef.current !== null) {
        const vx = Math.abs(e.clientX - lastClientXRef.current)
        setDragVelocity(vx)
        if (idleTimerRef.current) clearTimeout(idleTimerRef.current)
        idleTimerRef.current = setTimeout(() => {
          setDragVelocity(0)
        }, 65)
      }
      lastClientXRef.current = e.clientX
    }

    const handleUp = () => {
      setActiveThumbIndex(null)
      setDragVelocity(0)
      lastClientXRef.current = null
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current)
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
  }, [activeThumbIndex])

  const handleControlPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return
    lastClientXRef.current = e.clientX

    // Determine which thumb is closest to the pointer click position
    const rect = controlRef.current?.getBoundingClientRect()
    let targetIndex = 0
    let isFarJump = false

    if (rect && rect.width > 0) {
      const pct = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
      const clickedVal = min + pct * (max - min)
      let minDist = Infinity
      currentValues.forEach((v, idx) => {
        const dist = Math.abs(v - clickedVal)
        if (dist < minDist) {
          minDist = dist
          targetIndex = idx
        }
      })
      // If user clicked noticeably away from the thumb, trigger liquid jump stretch
      isFarJump = minDist > (max - min) * 0.04
    }

    setActiveThumbIndex(targetIndex)
    if (isFarJump && !isStatic) {
      setJumpPulses((prev) => ({
        ...prev,
        [targetIndex]: (prev[targetIndex] ?? 0) + 1,
      }))
    }
  }

  const stopValues = React.useMemo(() => {
    if (max <= min) return []
    if (typeof stops === "number" && stops >= 2 && stops <= 13) {
      return Array.from(
        { length: stops },
        (_, idx) => min + (idx / (stops - 1)) * (max - min)
      )
    }
    if (!showStops || step <= 0) return []
    const count = Math.round((max - min) / step)
    if (count < 1 || count > 12) return []
    return Array.from({ length: count + 1 }, (_, idx) => min + idx * step)
  }, [stops, showStops, min, max, step])

  const activeMaxValue = currentValues[currentValues.length - 1] ?? min

  return (
    <SliderPrimitive.Root
      className={cn("data-horizontal:w-full data-vertical:h-full", className)}
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      step={step}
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
      <SliderPrimitive.Control
        ref={controlRef}
        onPointerDown={handleControlPointerDown}
        className="relative flex w-full cursor-pointer touch-none items-center py-2 select-none data-disabled:cursor-not-allowed data-disabled:opacity-50 data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-col data-vertical:px-2 data-vertical:py-0"
      >
        <SliderPrimitive.Track
          data-slot="slider-track"
          className="relative grow overflow-hidden rounded-full bg-input/90 backdrop-blur-sm select-none data-horizontal:h-2 data-horizontal:w-full data-vertical:h-full data-vertical:w-2"
        >
          <SliderPrimitive.Indicator
            data-slot="slider-range"
            className="bg-primary select-none data-horizontal:h-full data-vertical:w-full"
          />
          {stopValues.length > 0 ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-between px-2.5"
            >
              {stopValues.map((stopVal) => {
                const isFilled = stopVal <= activeMaxValue
                return (
                  <span
                    key={stopVal}
                    className={cn(
                      "size-1 rounded-full transition-colors duration-150",
                      isFilled
                        ? "bg-primary-foreground/65"
                        : "bg-muted-foreground/45"
                    )}
                  />
                )
              })}
            </div>
          ) : null}
        </SliderPrimitive.Track>
        {currentValues.map((thumbVal, index) => (
          <LiquidThumb
            key={index}
            value={thumbVal}
            isStatic={isStatic}
            isActive={activeThumbIndex === index}
            dragVelocity={activeThumbIndex === index ? dragVelocity : 0}
            jumpPulse={jumpPulses[index] ?? 0}
            showValueTooltip={showValueTooltip}
            formatValue={formatValue}
            onHoverChange={() => {}}
          />
        ))}
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}

export { Slider }
