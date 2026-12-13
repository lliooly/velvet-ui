"use client"

import * as React from "react"
import {
  LayoutGroup,
  MotionConfig,
  useMotionTemplate,
  useMotionValue,
  useSpring,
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

/**
 * Shared Velvet tactile glass interaction hook:
 * - Pointer-following frosted sheen light (works with both mouse hover & touch press)
 * - Subtle press lift + bounded magnetic drag while held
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
  const sheenOpacityVal = useMotionValue(0)
  const smoothSheenOpacity = useSpring(sheenOpacityVal, {
    stiffness: 260,
    damping: 26,
  })

  const originRef = React.useRef<{ x: number; y: number } | null>(null)
  const elementRef = React.useRef<HTMLElement | null>(null)
  const isPressedRef = React.useRef(false)
  const isHoveredRef = React.useRef(false)
  const idleTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const detachWindowListenersRef = React.useRef<(() => void) | null>(null)
  const [engaged, setEngaged] = React.useState(false)

  const clearIdleTimer = React.useCallback(() => {
    if (idleTimerRef.current !== null) {
      clearTimeout(idleTimerRef.current)
      idleTimerRef.current = null
    }
  }, [])

  const scheduleDisengage = React.useCallback(() => {
    clearIdleTimer()
    const settleMs = Math.round(420 / Math.max(0.25, timeScale))
    idleTimerRef.current = setTimeout(() => {
      idleTimerRef.current = null
      if (!isPressedRef.current && !isHoveredRef.current) {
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
    isPressedRef.current = false
    originRef.current = null
    detachWindowListeners()
    rawX.set(0)
    rawY.set(0)
    rawScale.set(1)
  }, [detachWindowListeners, rawX, rawY, rawScale])

  React.useEffect(() => {
    if (isStatic) {
      isHoveredRef.current = false
      clearIdleTimer()
      resetPress()
      sheenOpacityVal.set(0)
    }
  }, [isStatic, clearIdleTimer, resetPress, sheenOpacityVal])

  React.useEffect(() => {
    return () => {
      clearIdleTimer()
      detachWindowListeners()
    }
  }, [clearIdleTimer, detachWindowListeners])

  const attachWindowListeners = React.useCallback(() => {
    detachWindowListeners()

    const handleWindowMove = (e: PointerEvent) => {
      if (!isPressedRef.current || !originRef.current) return
      const rawDx = (e.clientX - originRef.current.x) * dragFactor
      const rawDy = (e.clientY - originRef.current.y) * dragFactor
      // Smooth asymptotic rubber-band clamping: feels elastic, never escapes maxDrag
      const clampedX = maxDrag * Math.tanh(rawDx / maxDrag)
      const clampedY = maxDrag * Math.tanh(rawDy / maxDrag)
      rawX.set(clampedX)
      rawY.set(clampedY)
      updateSheen(e.clientX, e.clientY)
    }

    const handleWindowUp = () => {
      if (!isPressedRef.current) return
      resetPress()
      sheenOpacityVal.set(isHoveredRef.current ? sheenOpacity * 0.75 : 0)
      if (!isHoveredRef.current) {
        scheduleDisengage()
      }
    }

    window.addEventListener("pointermove", handleWindowMove, { passive: true })
    window.addEventListener("pointerup", handleWindowUp)
    window.addEventListener("pointercancel", handleWindowUp)

    detachWindowListenersRef.current = () => {
      window.removeEventListener("pointermove", handleWindowMove)
      window.removeEventListener("pointerup", handleWindowUp)
      window.removeEventListener("pointercancel", handleWindowUp)
    }
  }, [
    detachWindowListeners,
    dragFactor,
    maxDrag,
    rawX,
    rawY,
    resetPress,
    scheduleDisengage,
    sheenOpacity,
    sheenOpacityVal,
    updateSheen,
  ])

  const handlers = React.useMemo(
    () => ({
      onPointerEnter: (e: React.PointerEvent<HTMLElement>) => {
        if (isStatic) return
        isHoveredRef.current = true
        clearIdleTimer()
        setEngaged(true)
        elementRef.current = e.currentTarget
        updateSheen(e.clientX, e.clientY, e.currentTarget)
        sheenOpacityVal.set(sheenOpacity * 0.75)
      },
      onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
        if (isStatic) return
        elementRef.current = e.currentTarget
        updateSheen(e.clientX, e.clientY, e.currentTarget)
      },
      onPointerLeave: () => {
        if (isStatic) return
        isHoveredRef.current = false
        if (!isPressedRef.current) {
          sheenOpacityVal.set(0)
          scheduleDisengage()
        }
      },
      onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
        if (isStatic) return
        clearIdleTimer()
        setEngaged(true)
        elementRef.current = e.currentTarget
        isPressedRef.current = true
        originRef.current = { x: e.clientX, y: e.clientY }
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
      pressScale,
      scheduleDisengage,
      sheenOpacity,
      sheenOpacityVal,
      rawScale,
      updateSheen,
    ]
  )

  const sheenBackground = useMotionTemplate`radial-gradient(${sheenSize}px circle at ${sheenX}px ${sheenY}px, color-mix(in oklch, var(--foreground) 16%, white 84%), transparent 72%)`
  const isActive = !isStatic && engaged

  return {
    isStatic,
    isActive,
    motionStyle: isActive ? { x, y, scale } : undefined,
    sheenStyle: {
      background: sheenBackground,
      opacity: isStatic ? 0 : smoothSheenOpacity,
    },
    handlers,
  }
}
