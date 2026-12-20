"use client"

import * as React from "react"
import {
  LayoutGroup,
  MotionConfig,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
  type Transition,
} from "motion/react"

/**
 * Velvet UI spring presets.
 * Calibrated for a fluid, tactile, and restrained feel:
 * silky deceleration with quasi-critical damping so surfaces never overshoot off-screen.
 */
export const velvetSprings = {
  /** Primary unhurried, silky feel (signature Velvet default) */
  gentle: {
    type: "spring" as const,
    stiffness: 170,
    damping: 23,
    mass: 1,
  },
  /** Balanced spring for overlays, shared layouts, and morphs */
  velvet: {
    type: "spring" as const,
    stiffness: 200,
    damping: 24,
    mass: 0.95,
  },
  /** Responsive tactile spring for interactive controls */
  snappy: {
    type: "spring" as const,
    stiffness: 240,
    damping: 25,
    mass: 0.9,
  },
  /** Crisp micro-feedback for badges, tooltips, and icon transitions */
  micro: {
    type: "spring" as const,
    stiffness: 280,
    damping: 27,
    mass: 0.85,
  },
  /** Restrained elastic spring with subtle deceleration & ~4% rebound (AI fly-in & disclosures) */
  bouncy: {
    type: "spring" as const,
    stiffness: 220,
    damping: 19,
    mass: 0.95,
  },
} as const

export type VelvetSpringName = keyof typeof velvetSprings

/** Restrained cubic-bezier for opacity, blur, and backdrop fades */
export const velvetEase = [0.22, 1, 0.36, 1] as const

export const velvetDuration = {
  instant: 0.14,
  fast: 0.22,
  normal: 0.3,
  slow: 0.42,
} as const

export type VelvetSide = "top" | "bottom" | "left" | "right"

/**
 * Computes subtle directional offset for side-aware overlays (Popover, Tooltip, Menu, Select).
 */
export function getSideOffset(side: VelvetSide = "bottom", distance = 6) {
  switch (side) {
    case "top":
      return { x: 0, y: distance }
    case "bottom":
      return { x: 0, y: -distance }
    case "left":
      return { x: distance, y: 0 }
    case "right":
      return { x: -distance, y: 0 }
  }
}

/**
 * Computes natural transform-origin anchored toward the trigger.
 */
export function getSideOrigin(side: VelvetSide = "bottom"): string {
  switch (side) {
    case "top":
      return "bottom center"
    case "bottom":
      return "top center"
    case "left":
      return "right center"
    case "right":
      return "left center"
  }
}

/**
 * Anisotropic droplet expansion keyframes for dropdowns & popovers.
 * Condenses smoothly at the trigger edge and blooms cleanly into place.
 */
export function getDropletMotion(side: VelvetSide = "bottom") {
  const isVertical = side === "top" || side === "bottom"
  const offset = getSideOffset(side, 12)

  return {
    origin: getSideOrigin(side),
    initial: {
      opacity: 0,
      scaleX: isVertical ? 0.72 : 0.26,
      scaleY: isVertical ? 0.26 : 0.72,
      x: offset.x,
      y: offset.y,
      borderRadius: 40,
      filter: "blur(6px)",
    },
    animate: {
      opacity: 1,
      scaleX: 1,
      scaleY: 1,
      x: 0,
      y: 0,
      borderRadius: 24,
      filter: "blur(0px)",
    },
    exit: {
      opacity: 0,
      scaleX: isVertical ? 0.76 : 0.3,
      scaleY: isVertical ? 0.3 : 0.76,
      x: offset.x * 0.8,
      y: offset.y * 0.8,
      borderRadius: 40,
      filter: "blur(5px)",
    },
  }
}

/**
 * Scales a Motion transition by `timeScale` (e.g. 0.5 or 0.25 for slow-motion)
 * while preserving exact spring damping ratio and bounce profile:
 *   k' = k * s^2,  c' = c * s,  m' = m
 */
export function scaleTransition<T extends Transition>(
  transition: T,
  timeScale: number
): T {
  if (timeScale === 1 || timeScale <= 0) return transition

  if ("type" in transition && transition.type === "spring") {
    const spring = transition as Transition & {
      stiffness?: number
      damping?: number
      duration?: number
      delay?: number
    }
    const next = { ...spring }
    if (typeof spring.stiffness === "number") {
      next.stiffness = spring.stiffness * timeScale * timeScale
    }
    if (typeof spring.damping === "number") {
      next.damping = spring.damping * timeScale
    }
    if (typeof spring.duration === "number") {
      next.duration = spring.duration / timeScale
    }
    if (typeof spring.delay === "number") {
      next.delay = spring.delay / timeScale
    }
    return next as T
  }

  const tween = transition as Transition & {
    duration?: number
    delay?: number
  }
  const next = { ...tween }
  if (typeof tween.duration === "number") {
    next.duration = tween.duration / timeScale
  }
  if (typeof tween.delay === "number") {
    next.delay = tween.delay / timeScale
  }
  return next as T
}

interface VelvetMotionContextValue {
  /** Playback speed multiplier (1 = normal, 0.5 = half speed, 0.25 = quarter speed) */
  timeScale: number
  /** Globally disable component animations (useful for A/B comparison or testing) */
  disabled: boolean
}

const VelvetMotionContext = React.createContext<VelvetMotionContextValue>({
  timeScale: 1,
  disabled: false,
})

export interface VelvetMotionProviderProps {
  children: React.ReactNode
  timeScale?: number
  disabled?: boolean
  reducedMotion?: "user" | "always" | "never"
}

export function VelvetMotionProvider({
  children,
  timeScale = 1,
  disabled = false,
  reducedMotion = "user",
}: VelvetMotionProviderProps) {
  const value = React.useMemo(
    () => ({ timeScale, disabled }),
    [timeScale, disabled]
  )

  return (
    <VelvetMotionContext.Provider value={value}>
      <MotionConfig reducedMotion={disabled ? "always" : reducedMotion}>
        {children}
      </MotionConfig>
    </VelvetMotionContext.Provider>
  )
}

export function useVelvetMotion() {
  return React.useContext(VelvetMotionContext)
}

export function useVelvetSpring(name: VelvetSpringName = "gentle"): Transition {
  const { timeScale, disabled } = useVelvetMotion()
  return React.useMemo(() => {
    if (disabled) return { duration: 0 }
    return scaleTransition(velvetSprings[name], timeScale)
  }, [name, timeScale, disabled])
}

export function useVelvetTransition<T extends Transition>(transition: T): T {
  const { timeScale, disabled } = useVelvetMotion()
  return React.useMemo(() => {
    if (disabled) return { duration: 0 } as T
    return scaleTransition(transition, timeScale)
  }, [transition, timeScale, disabled])
}

/**
 * Context used by morphing overlays (Dialog, AlertDialog, droplet popups)
 * to temporarily pause descendant `layout` / `layoutId` projections while
 * the container itself is mid-morph, preventing nested child warp/drift.
 */
const VelvetLayoutLockContext = React.createContext<boolean>(false)

export interface VelvetLayoutGuardProps {
  /** When true, suppresses descendant `layout` / `layoutId` projections */
  locked: boolean
  children: React.ReactNode
}

/**
 * Isolates descendant layout projections in a fresh non-inheriting LayoutGroup
 * and propagates `locked` state so children wait until the parent morph settles.
 */
export function VelvetLayoutGuard({
  locked,
  children,
}: VelvetLayoutGuardProps) {
  const parentLocked = React.useContext(VelvetLayoutLockContext)
  const groupId = React.useId()

  return (
    <LayoutGroup id={`velvet-guard-${groupId}`} inherit={false}>
      <VelvetLayoutLockContext.Provider value={parentLocked || locked}>
        {children}
      </VelvetLayoutLockContext.Provider>
    </LayoutGroup>
  )
}

/**
 * Returns true when `layout` / `layoutId` animations are safe to run
 * (neither globally/locally disabled nor inside a currently morphing ancestor).
 */
export function useVelvetLayoutEnabled(localDisabled = false): boolean {
  const { disabled: globalDisabled } = useVelvetMotion()
  const ancestorLocked = React.useContext(VelvetLayoutLockContext)
  return !localDisabled && !globalDisabled && !ancestorLocked
}

/**
 * Context used by unified group containers (e.g. ButtonGroup) so child controls
 * defer press-lift, magnetic drag, and sheen to the whole group as a single unit.
 */
export const VelvetGroupMotionContext = React.createContext<boolean>(false)

export function useVelvetInGroup(): boolean {
  return React.useContext(VelvetGroupMotionContext)
}

/**
 * Returns true when a PointerEvent originates from a touch contact.
 * Used across Velvet components to prevent synthetic mobile hover states
 * from sticking after tap release.
 */
export function isTouchPointer(event: { pointerType?: string }): boolean {
  return event.pointerType === "touch"
}

/**
 * Returns true when an element currently matches `:focus-visible`,
 * so keyboard navigation keeps gliding focus pills without mobile tap-focus
 * leaving hover indicators stuck.
 */
export function isFocusVisible(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false
  try {
    return target.matches(":focus-visible")
  } catch {
    return false
  }
}

/**
 * Fires a tactile pulse immediately on pointerdown for mouse/pen, and defers
 * to non-scroll tap completion on touch so scrolling past inputs or selects
 * never triggers accidental scale jumps while preserving the exact pulse on tap.
 */
export function useTapSafeTrigger(callback: () => void) {
  const callbackRef = React.useRef(callback)
  React.useEffect(() => {
    callbackRef.current = callback
  }, [callback])

  const cleanupRef = React.useRef<(() => void) | null>(null)

  React.useEffect(() => {
    return () => {
      cleanupRef.current?.()
      cleanupRef.current = null
    }
  }, [])

  return React.useCallback((e: React.PointerEvent<HTMLElement>) => {
    if (!isTouchPointer(e)) {
      callbackRef.current()
      return
    }

    cleanupRef.current?.()

    const originX = e.clientX
    const originY = e.clientY
    const pointerId = e.pointerId
    let cancelled = false

    const cleanup = () => {
      window.removeEventListener("pointermove", handleMove)
      window.removeEventListener("pointerup", handleUp)
      window.removeEventListener("pointercancel", handleCancel)
      window.removeEventListener("scroll", handleCancel, true)
      if (cleanupRef.current === cleanup) {
        cleanupRef.current = null
      }
    }

    const handleMove = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return
      if (Math.hypot(ev.clientX - originX, ev.clientY - originY) > 10) {
        cancelled = true
        cleanup()
      }
    }

    const handleUp = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return
      cleanup()
      if (!cancelled) {
        callbackRef.current()
      }
    }

    const handleCancel = () => {
      cancelled = true
      cleanup()
    }

    cleanupRef.current = cleanup
    window.addEventListener("pointermove", handleMove, { passive: true })
    window.addEventListener("pointerup", handleUp)
    window.addEventListener("pointercancel", handleCancel)
    window.addEventListener("scroll", handleCancel, {
      capture: true,
      passive: true,
    })
  }, [])
}

export interface LiquidInteractionOptions {
  disabled?: boolean
  /** Subtle scale applied while pressed */
  pressScale?: number
  /** Maximum magnetic drag offset in px while held */
  maxDrag?: number
  /** Magnetic drag resistance factor (0.08 - 0.25) */
  dragFactor?: number
  /** Radius of the pointer-following frosted sheen in px */
  sheenSize?: number
  /** Peak opacity of the pointer-following sheen */
  sheenOpacity?: number
}

const TOUCH_SCROLL_SLOP_PX = 10
const TOUCH_ENGAGE_DELAY_MS = 55
const TOUCH_MIN_PULSE_MS = 115

/**
 * Shared Velvet tactile glass interaction hook:
 * - Pointer-following frosted sheen light (mouse hover & touch press/drag without sticky touch hover)
 * - Subtle press lift + bounded magnetic drag while held (with touch scroll-intent guard & minimum tap pulse)
 * - Smooth spring snap-back on release
 */
export function useLiquidInteraction({
  disabled = false,
  pressScale = 1.028,
  maxDrag = 6,
  dragFactor = 0.14,
  sheenSize = 110,
  sheenOpacity = 0.2,
}: LiquidInteractionOptions = {}) {
  const { timeScale, disabled: globalDisabled } = useVelvetMotion()
  const isStatic = disabled || globalDisabled

  const springConfig = React.useMemo(() => {
    const base = velvetSprings.gentle
    if (isStatic) return { stiffness: 1000, damping: 100, mass: 0.1 }
    return {
      stiffness: base.stiffness * timeScale * timeScale,
      damping: base.damping * timeScale,
      mass: base.mass,
    }
  }, [isStatic, timeScale])

  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const rawScale = useMotionValue(1)

  const x = useSpring(rawX, springConfig)
  const y = useSpring(rawY, springConfig)
  const scale = useSpring(rawScale, springConfig)

  const sheenX = useMotionValue(0)
  const sheenY = useMotionValue(0)
  const sheenRadius = useMotionValue(sheenSize)
  const sheenOpacityVal = useMotionValue(0)
  const smoothSheenOpacity = useSpring(sheenOpacityVal, {
    stiffness: 260,
    damping: 26,
  })

  const originRef = React.useRef<{ x: number; y: number } | null>(null)
  const elementRef = React.useRef<HTMLElement | null>(null)
  const isPressedRef = React.useRef(false)
  const isHoveredRef = React.useRef(false)
  const activePointerTypeRef = React.useRef<"mouse" | "touch" | "pen" | null>(
    null
  )
  const activePointerIdRef = React.useRef<number | null>(null)
  const touchActivatedRef = React.useRef(false)
  const touchActivatedAtRef = React.useRef(0)
  const touchCancelledRef = React.useRef(false)
  const touchDelayTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  )
  const touchPulseTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  )
  const idleTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const detachWindowListenersRef = React.useRef<(() => void) | null>(null)
  const [engaged, setEngaged] = React.useState(false)

  React.useEffect(() => {
    if (activePointerTypeRef.current !== "touch") {
      sheenRadius.set(sheenSize)
    }
  }, [sheenSize, sheenRadius])

  const clearIdleTimer = React.useCallback(() => {
    if (idleTimerRef.current !== null) {
      clearTimeout(idleTimerRef.current)
      idleTimerRef.current = null
    }
  }, [])

  const clearTouchDelayTimer = React.useCallback(() => {
    if (touchDelayTimerRef.current !== null) {
      clearTimeout(touchDelayTimerRef.current)
      touchDelayTimerRef.current = null
    }
  }, [])

  const clearTouchPulseTimer = React.useCallback(() => {
    if (touchPulseTimerRef.current !== null) {
      clearTimeout(touchPulseTimerRef.current)
      touchPulseTimerRef.current = null
    }
  }, [])

  const scheduleDisengage = React.useCallback(() => {
    clearIdleTimer()
    const settleMs = Math.round(420 / Math.max(0.25, timeScale))
    idleTimerRef.current = setTimeout(() => {
      idleTimerRef.current = null
      if (
        !isPressedRef.current &&
        !isHoveredRef.current &&
        touchPulseTimerRef.current === null
      ) {
        setEngaged(false)
      }
    }, settleMs)
  }, [clearIdleTimer, timeScale])

  const updateSheen = React.useCallback(
    (clientX: number, clientY: number, el?: HTMLElement | null) => {
      const target = el ?? elementRef.current
      if (!target) return
      const rect = target.getBoundingClientRect()
      sheenX.set(clientX - rect.left)
      sheenY.set(clientY - rect.top)
    },
    [sheenX, sheenY]
  )

  const detachWindowListeners = React.useCallback(() => {
    detachWindowListenersRef.current?.()
    detachWindowListenersRef.current = null
  }, [])

  const resetPress = React.useCallback(() => {
    clearTouchDelayTimer()
    isPressedRef.current = false
    originRef.current = null
    activePointerIdRef.current = null
    activePointerTypeRef.current = null
    touchActivatedRef.current = false
    touchCancelledRef.current = false
    detachWindowListeners()
    rawX.set(0)
    rawY.set(0)
    rawScale.set(1)
  }, [clearTouchDelayTimer, detachWindowListeners, rawX, rawY, rawScale])

  React.useEffect(() => {
    if (isStatic) {
      isHoveredRef.current = false
      clearIdleTimer()
      clearTouchPulseTimer()
      resetPress()
      sheenOpacityVal.set(0)
    }
  }, [
    isStatic,
    clearIdleTimer,
    clearTouchPulseTimer,
    resetPress,
    sheenOpacityVal,
  ])

  React.useEffect(() => {
    return () => {
      clearIdleTimer()
      clearTouchDelayTimer()
      clearTouchPulseTimer()
      detachWindowListeners()
    }
  }, [
    clearIdleTimer,
    clearTouchDelayTimer,
    clearTouchPulseTimer,
    detachWindowListeners,
  ])

  const attachWindowListeners = React.useCallback(() => {
    detachWindowListeners()

    const handleWindowMove = (e: PointerEvent) => {
      if (!isPressedRef.current || !originRef.current) return
      if (
        activePointerIdRef.current !== null &&
        e.pointerId !== activePointerIdRef.current
      ) {
        return
      }

      if (activePointerTypeRef.current === "touch") {
        const dx = e.clientX - originRef.current.x
        const dy = e.clientY - originRef.current.y

        if (!touchActivatedRef.current) {
          if (Math.hypot(dx, dy) > TOUCH_SCROLL_SLOP_PX) {
            touchCancelledRef.current = true
            resetPress()
            sheenOpacityVal.set(0)
            scheduleDisengage()
          }
          return
        }

        const rawDx = dx * dragFactor
        const rawDy = dy * dragFactor
        const clampedX = maxDrag * Math.tanh(rawDx / maxDrag)
        const clampedY = maxDrag * Math.tanh(rawDy / maxDrag)
        rawX.set(clampedX)
        rawY.set(clampedY)
        updateSheen(e.clientX, e.clientY)
        return
      }

      const rawDx = (e.clientX - originRef.current.x) * dragFactor
      const rawDy = (e.clientY - originRef.current.y) * dragFactor
      // Smooth asymptotic rubber-band clamping: feels elastic, never escapes maxDrag
      const clampedX = maxDrag * Math.tanh(rawDx / maxDrag)
      const clampedY = maxDrag * Math.tanh(rawDy / maxDrag)
      rawX.set(clampedX)
      rawY.set(clampedY)
      updateSheen(e.clientX, e.clientY)
    }

    const handleWindowUp = (e: PointerEvent) => {
      if (!isPressedRef.current) return
      if (
        activePointerIdRef.current !== null &&
        e.pointerId !== activePointerIdRef.current
      ) {
        return
      }

      const wasTouch = activePointerTypeRef.current === "touch"
      const isCancel = e.type === "pointercancel"

      if (wasTouch) {
        const wasActivated = touchActivatedRef.current
        const activatedAt = touchActivatedAtRef.current
        const wasCancelled = touchCancelledRef.current

        clearTouchDelayTimer()
        isPressedRef.current = false
        originRef.current = null
        activePointerIdRef.current = null
        activePointerTypeRef.current = null
        touchActivatedRef.current = false
        touchCancelledRef.current = false
        detachWindowListeners()

        rawX.set(0)
        rawY.set(0)

        if (isCancel || wasCancelled) {
          clearTouchPulseTimer()
          rawScale.set(1)
          sheenOpacityVal.set(0)
          scheduleDisengage()
          return
        }

        const minPulseMs = Math.round(
          TOUCH_MIN_PULSE_MS / Math.max(0.25, timeScale)
        )

        if (!wasActivated) {
          // Quick tap: play the full velvety Q-bounce & sheen pulse before releasing
          rawScale.set(pressScale)
          sheenOpacityVal.set(sheenOpacity)
          clearTouchPulseTimer()
          touchPulseTimerRef.current = setTimeout(() => {
            touchPulseTimerRef.current = null
            if (!isPressedRef.current) {
              rawScale.set(1)
              sheenOpacityVal.set(0)
              scheduleDisengage()
            }
          }, minPulseMs)
          return
        }

        const elapsed = performance.now() - activatedAt
        const remaining = minPulseMs - elapsed
        if (remaining > 16) {
          clearTouchPulseTimer()
          touchPulseTimerRef.current = setTimeout(() => {
            touchPulseTimerRef.current = null
            if (!isPressedRef.current) {
              rawScale.set(1)
              sheenOpacityVal.set(0)
              scheduleDisengage()
            }
          }, Math.round(remaining))
          return
        }

        rawScale.set(1)
        sheenOpacityVal.set(0)
        scheduleDisengage()
        return
      }

      resetPress()
      sheenOpacityVal.set(isHoveredRef.current ? sheenOpacity * 0.75 : 0)
      if (!isHoveredRef.current) {
        scheduleDisengage()
      }
    }

    const handleTouchScroll = () => {
      if (activePointerTypeRef.current !== "touch" || !isPressedRef.current) {
        return
      }
      touchCancelledRef.current = true
      clearTouchPulseTimer()
      resetPress()
      sheenOpacityVal.set(0)
      scheduleDisengage()
    }

    const handleTouchContextMenu = (e: MouseEvent) => {
      if (activePointerTypeRef.current !== "touch" || !isPressedRef.current) {
        return
      }
      const target = e.target
      if (
        target instanceof Element &&
        target.closest("a, input, textarea, [contenteditable='true']")
      ) {
        return
      }
      e.preventDefault()
    }

    window.addEventListener("pointermove", handleWindowMove, { passive: true })
    window.addEventListener("pointerup", handleWindowUp)
    window.addEventListener("pointercancel", handleWindowUp)
    if (activePointerTypeRef.current === "touch") {
      window.addEventListener("scroll", handleTouchScroll, {
        capture: true,
        passive: true,
      })
      window.addEventListener("contextmenu", handleTouchContextMenu)
    }

    detachWindowListenersRef.current = () => {
      window.removeEventListener("pointermove", handleWindowMove)
      window.removeEventListener("pointerup", handleWindowUp)
      window.removeEventListener("pointercancel", handleWindowUp)
      window.removeEventListener("scroll", handleTouchScroll, true)
      window.removeEventListener("contextmenu", handleTouchContextMenu)
    }
  }, [
    clearTouchDelayTimer,
    clearTouchPulseTimer,
    detachWindowListeners,
    dragFactor,
    maxDrag,
    pressScale,
    rawScale,
    rawX,
    rawY,
    resetPress,
    scheduleDisengage,
    sheenOpacity,
    sheenOpacityVal,
    timeScale,
    updateSheen,
  ])

  const handlers = React.useMemo(
    () => ({
      onPointerEnter: (e: React.PointerEvent<HTMLElement>) => {
        if (isStatic || isTouchPointer(e)) return
        isHoveredRef.current = true
        clearIdleTimer()
        clearTouchPulseTimer()
        setEngaged(true)
        sheenRadius.set(sheenSize)
        elementRef.current = e.currentTarget
        updateSheen(e.clientX, e.clientY, e.currentTarget)
        sheenOpacityVal.set(sheenOpacity * 0.75)
      },
      onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
        if (isStatic || isTouchPointer(e)) return
        elementRef.current = e.currentTarget
        updateSheen(e.clientX, e.clientY, e.currentTarget)
      },
      onPointerLeave: () => {
        if (isStatic) return
        isHoveredRef.current = false
        if (!isPressedRef.current && touchPulseTimerRef.current === null) {
          sheenOpacityVal.set(0)
          scheduleDisengage()
        }
      },
      onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
        if (isStatic) return
        clearIdleTimer()
        clearTouchDelayTimer()
        clearTouchPulseTimer()
        elementRef.current = e.currentTarget
        originRef.current = { x: e.clientX, y: e.clientY }
        activePointerIdRef.current = e.pointerId
        isPressedRef.current = true

        if (isTouchPointer(e)) {
          activePointerTypeRef.current = "touch"
          isHoveredRef.current = false
          touchActivatedRef.current = false
          touchCancelledRef.current = false
          // Pre-warm motion bindings at rest (scale 1, opacity 0) so the very first
          // touch frame animates smoothly without a mid-spring mount snap.
          setEngaged(true)
          sheenRadius.set(Math.max(Math.round(sheenSize * 1.4), 136))
          updateSheen(e.clientX, e.clientY, e.currentTarget)
          attachWindowListeners()
          touchDelayTimerRef.current = setTimeout(() => {
            touchDelayTimerRef.current = null
            if (isPressedRef.current && !touchCancelledRef.current) {
              touchActivatedRef.current = true
              touchActivatedAtRef.current = performance.now()
              rawScale.set(pressScale)
              sheenOpacityVal.set(sheenOpacity)
            }
          }, TOUCH_ENGAGE_DELAY_MS)
          return
        }

        activePointerTypeRef.current =
          e.pointerType === "pen" ? "pen" : "mouse"
        touchActivatedRef.current = true
        touchCancelledRef.current = false
        setEngaged(true)
        sheenRadius.set(sheenSize)
        attachWindowListeners()
        updateSheen(e.clientX, e.clientY, e.currentTarget)
        sheenOpacityVal.set(sheenOpacity)
        rawScale.set(pressScale)
      },
    }),
    [
      isStatic,
      attachWindowListeners,
      clearIdleTimer,
      clearTouchDelayTimer,
      clearTouchPulseTimer,
      pressScale,
      scheduleDisengage,
      sheenOpacity,
      sheenOpacityVal,
      sheenRadius,
      sheenSize,
      rawScale,
      updateSheen,
    ]
  )

  const sheenBackground = useMotionTemplate`radial-gradient(${sheenRadius}px circle at ${sheenX}px ${sheenY}px, color-mix(in oklch, var(--foreground) 16%, white 84%), transparent 72%)`
  const isActive = !isStatic && engaged

  const motionStyle = React.useMemo(
    () => (isActive ? { x, y, scale } : undefined),
    [isActive, x, y, scale]
  )

  const sheenStyle = React.useMemo(
    () => ({
      background: sheenBackground,
      opacity: isStatic ? 0 : smoothSheenOpacity,
    }),
    [sheenBackground, isStatic, smoothSheenOpacity]
  )

  return {
    isStatic,
    isActive,
    motionStyle,
    sheenStyle,
    handlers,
  }
}

export interface VelvetSpringCollapseProps {
  /** Whether the collapsible body is expanded */
  open: boolean
  /** Spring preset used when expanding (defaults to "bouncy" for a decelerating micro-rebound) */
  spring?: VelvetSpringName
  /** Disables height & opacity spring animations */
  disableMotion?: boolean
  /** Extra classes applied to the full-width inner measurement wrapper */
  className?: string
  children: React.ReactNode
}

/**
 * Wrap-safe, non-linear spring disclosure container.
 * Uses ResizeObserver on a full-width inner box + useSpring height tracking so
 * text wrapping mid-expansion or during live token streaming smoothly interpolates
 * without layout jumps, clipping, or abrupt snapping.
 */
export function VelvetSpringCollapse({
  open,
  spring = "bouncy",
  disableMotion = false,
  className,
  children,
}: VelvetSpringCollapseProps) {
  const { timeScale, disabled: globalDisabled } = useVelvetMotion()
  const isStatic = disableMotion || globalDisabled

  const [prevOpen, setPrevOpen] = React.useState(open)
  const [isClosing, setIsClosing] = React.useState(false)
  const [hasMeasured, setHasMeasured] = React.useState(!open)
  const [settled, setSettled] = React.useState(open)

  if (open !== prevOpen) {
    setPrevOpen(open)
    if (open) {
      setIsClosing(false)
      setSettled(false)
    } else {
      setIsClosing(!isStatic)
      setSettled(false)
    }
  }

  const shouldRender = open || (!isStatic && isClosing)

  const innerRef = React.useRef<HTMLDivElement | null>(null)
  const openRef = React.useRef(open)
  const initialOpenRef = React.useRef(open)
  const hasMeasuredRef = React.useRef(!open)
  const closeTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    openRef.current = open
  }, [open])

  const springConfig = React.useMemo(() => {
    const base = velvetSprings[open ? spring : "velvet"]
    if (isStatic) return { stiffness: 1000, damping: 100, mass: 0.1 }
    return {
      stiffness: base.stiffness * timeScale * timeScale,
      damping: base.damping * timeScale,
      mass: base.mass,
    }
  }, [isStatic, open, spring, timeScale])

  const opacitySpringConfig = React.useMemo(() => {
    const base = velvetSprings.velvet
    if (isStatic) return { stiffness: 1000, damping: 100, mass: 0.1 }
    return {
      stiffness: base.stiffness * timeScale * timeScale,
      damping: base.damping * timeScale,
      mass: base.mass,
    }
  }, [isStatic, timeScale])

  const rawHeight = useMotionValue(0)
  const springHeight = useSpring(rawHeight, springConfig)
  const clampedHeight = useTransform(springHeight, (v) => Math.max(0, v))

  const rawOpacity = useMotionValue(open ? 1 : 0)
  const springOpacity = useSpring(rawOpacity, opacitySpringConfig)

  const rawSlideY = useMotionValue(open ? 0 : -4)
  const springSlideY = useSpring(rawSlideY, springConfig)

  const clearCloseTimer = React.useCallback(() => {
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }, [])

  React.useEffect(() => {
    return () => clearCloseTimer()
  }, [clearCloseTimer])

  // Drive MotionValues and asynchronous settle/unmount timers
  React.useEffect(() => {
    if (isStatic) {
      clearCloseTimer()
      return
    }

    if (open) {
      clearCloseTimer()
      rawOpacity.set(1)
      rawSlideY.set(0)
      const settleTimer = setTimeout(
        () => {
          if (openRef.current) setSettled(true)
        },
        Math.round(460 / Math.max(0.25, timeScale))
      )
      return () => clearTimeout(settleTimer)
    }

    rawHeight.set(0)
    rawOpacity.set(0)
    rawSlideY.set(-4)

    clearCloseTimer()
    closeTimerRef.current = setTimeout(() => {
      if (!openRef.current) {
        setIsClosing(false)
      }
    }, Math.round(520 / Math.max(0.25, timeScale)))
  }, [
    open,
    isStatic,
    timeScale,
    rawHeight,
    rawOpacity,
    rawSlideY,
    clearCloseTimer,
  ])

  // Unmount early as soon as closing spring reaches 0
  React.useEffect(() => {
    if (isStatic || open || !shouldRender) return
    const unsubscribe = springHeight.on("change", (latest) => {
      if (!openRef.current && latest <= 0.6) {
        clearCloseTimer()
        setIsClosing(false)
      }
    })
    return () => unsubscribe()
  }, [isStatic, open, shouldRender, springHeight, clearCloseTimer])

  // Continuously observe inner height so line wraps & streaming tokens never jump
  React.useLayoutEffect(() => {
    if (isStatic || !shouldRender) return
    const el = innerRef.current
    if (!el) return

    const syncHeight = (fromObserver: boolean) => {
      const nextHeight = el.offsetHeight
      if (!openRef.current) return
      if (initialOpenRef.current && !hasMeasuredRef.current) {
        rawHeight.jump(nextHeight)
        springHeight.jump(nextHeight)
        rawOpacity.jump(1)
        springOpacity.jump(1)
        rawSlideY.jump(0)
        springSlideY.jump(0)
        initialOpenRef.current = false
        hasMeasuredRef.current = true
        if (fromObserver) setHasMeasured(true)
        return
      }
      if (!hasMeasuredRef.current) {
        hasMeasuredRef.current = true
        if (fromObserver) setHasMeasured(true)
      }
      rawHeight.set(nextHeight)
    }

    syncHeight(false)

    if (typeof ResizeObserver === "undefined") {
      const raf = requestAnimationFrame(() => setHasMeasured(true))
      return () => cancelAnimationFrame(raf)
    }

    const observer = new ResizeObserver(() => {
      setHasMeasured(true)
      syncHeight(true)
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [
    isStatic,
    shouldRender,
    open,
    rawHeight,
    springHeight,
    rawOpacity,
    springOpacity,
    rawSlideY,
    springSlideY,
  ])

  if (isStatic) {
    if (!open) return null
    return <div className={className}>{children}</div>
  }

  if (!shouldRender) return null

  return (
    <motion.div
      aria-hidden={!open}
      style={{
        height: hasMeasured || !open ? clampedHeight : "auto",
        opacity: springOpacity,
      }}
      className={
        open && settled
          ? "overflow-visible will-change-[height,opacity]"
          : "overflow-hidden will-change-[height,opacity]"
      }
    >
      <motion.div
        ref={innerRef}
        style={{ y: springSlideY }}
        className={className ? `w-full min-w-0 ${className}` : "w-full min-w-0"}
      >
        <VelvetLayoutGuard locked={!settled}>{children}</VelvetLayoutGuard>
      </motion.div>
    </motion.div>
  )
}

export interface UseVelvetAutoCollapseOptions {
  /** Whether automatic expand/collapse transitions are enabled (defaults to true) */
  enabled?: boolean
  /** Active/running state — auto-expands when transitioning from false to true */
  active?: boolean
  /** Completed state — auto-collapses after delay when transitioning from false to true */
  completed?: boolean
  /** Auto-expands if completed resets from true to false (e.g. Plan or Queue replay) */
  reopenOnReset?: boolean
  /** Delay in ms before auto-collapsing after completion (defaults to 700) */
  delay?: number
  /** Controlled open state */
  open?: boolean
  /** Initial uncontrolled open state (defaults to true) */
  defaultOpen?: boolean
  /** External callback invoked when open state changes */
  onOpenChange?: (open: boolean) => void
}

/**
 * Shared auto-expand / auto-collapse controller for executable AI Elements
 * (Reasoning, Plan, Task, Subagent, ToolCall, ToolChain, Terminal, TestResults, QueueSection).
 * Uses ref-stabilized callbacks so inline `onOpenChange` props never cancel pending collapse timers,
 * and always yields to explicit manual toggles by the user.
 */
export function useVelvetAutoCollapse({
  enabled = true,
  active = false,
  completed = false,
  reopenOnReset = false,
  delay = 700,
  open: controlledOpen,
  defaultOpen = true,
  onOpenChange,
}: UseVelvetAutoCollapseOptions) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const isControlled = controlledOpen !== undefined
  const resolvedOpen = isControlled ? controlledOpen : uncontrolledOpen

  const isControlledRef = React.useRef(isControlled)
  const onOpenChangeRef = React.useRef(onOpenChange)
  const prevActiveRef = React.useRef(active)
  const prevCompletedRef = React.useRef(completed)
  const userToggledRef = React.useRef(false)
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    isControlledRef.current = isControlled
    onOpenChangeRef.current = onOpenChange
  }, [isControlled, onOpenChange])

  const applyOpen = React.useCallback((next: boolean) => {
    if (!isControlledRef.current) {
      setUncontrolledOpen(next)
    }
    onOpenChangeRef.current?.(next)
  }, [])

  const setOpen = React.useCallback(
    (next: boolean) => {
      userToggledRef.current = true
      if (timerRef.current) {
        clearTimeout(timerRef.current)
        timerRef.current = null
      }
      applyOpen(next)
    },
    [applyOpen]
  )

  React.useEffect(() => {
    const wasActive = prevActiveRef.current
    const wasCompleted = prevCompletedRef.current
    prevActiveRef.current = active
    prevCompletedRef.current = completed

    if (!enabled) {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
        timerRef.current = null
      }
      return
    }

    if (active && !wasActive) {
      userToggledRef.current = false
      if (timerRef.current) {
        clearTimeout(timerRef.current)
        timerRef.current = null
      }
      applyOpen(true)
      return
    }

    if (reopenOnReset && !completed && wasCompleted) {
      userToggledRef.current = false
      if (timerRef.current) {
        clearTimeout(timerRef.current)
        timerRef.current = null
      }
      applyOpen(true)
      return
    }

    if (completed && (!wasCompleted || (wasActive && !active))) {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }
      timerRef.current = setTimeout(() => {
        timerRef.current = null
        if (!userToggledRef.current) {
          applyOpen(false)
        }
      }, delay)
    }
  }, [enabled, active, completed, reopenOnReset, delay, applyOpen])

  React.useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
        timerRef.current = null
      }
    }
  }, [])

  return {
    open: resolvedOpen,
    setOpen,
  }
}
