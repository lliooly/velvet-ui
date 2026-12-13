"use client"

import * as React from "react"
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type AnimationPlaybackControls,
} from "motion/react"

import { useVelvetMotion } from "@/lib/motion"
import { cn } from "@/lib/utils"

/** Silky ribbon V path (exact C1 horizontal trough at (86, 168), 45° exit to (204, 48)) */
export const VELVET_LOGO_V_PATH =
  "M 40 58 C 52 106, 62 168, 86 168 C 114 168, 144 108, 204 48"

/** Lower-left 45° shadcn-inspired pill path */
export const VELVET_LOGO_PILL_PATH = "M 136 210 L 168 178"

/** Exact arc length of VELVET_LOGO_V_PATH is 294.73; 296 + 134 = 430 seamless loop period */
const V_DASH_LEN = 296
const V_GAP_LEN = 134
const V_PERIOD = V_DASH_LEN + V_GAP_LEN

/** Rest coordinates for lower-left pill and upper-right kinetic orb */
const PILL_X1 = 136
const PILL_Y1 = 210
const PILL_X2 = 168
const PILL_Y2 = 178
const ORB_CX = 216
const ORB_CY = 130
const ORB_R = 16

export interface VelvetLogoHandle {
  /** Trigger the unified ↗ silk trace & liquid orb pulse animation (intensity defaults to 1) */
  play: (intensity?: number) => void
}

export interface VelvetLogoProps
  extends Omit<React.SVGProps<SVGSVGElement>, "ref"> {
  /** Optional ref exposing imperative `play()` for parent hover/click triggers */
  ref?: React.Ref<VelvetLogoHandle>
  /** Disable motion and render the static mark */
  disableMotion?: boolean
  /** Play the signature liquid pulse once on mount */
  playOnMount?: boolean
  /** Trigger animation directly on pointer enter / click (default: true) */
  interactive?: boolean
  /** Stroke width in 256×256 viewBox units (default: 30) */
  strokeWidth?: number
}

/**
 * Velvet UI signature brand mark:
 * - Upper silky ribbon V anchored to shadcn/ui's 45° diagonal grammar
 * - Lower parallel 45° pill + buoyant orb with unified ↗ Liquid Pulse choreography
 */
export function VelvetLogo({
  ref,
  className,
  disableMotion = false,
  playOnMount = false,
  interactive = true,
  strokeWidth = 30,
  onPointerEnter,
  onClick,
  ...props
}: VelvetLogoProps) {
  const { timeScale, disabled: globalDisabled } = useVelvetMotion()
  const prefersReducedMotion = useReducedMotion()
  const isStatic =
    disableMotion || globalDisabled || Boolean(prefersReducedMotion)

  const vOffset = useMotionValue(0)
  const pillSpring = useMotionValue(0)
  const orbSpring = useMotionValue(0)

  const pillPath = useTransform(pillSpring, (p) => {
    const x1 = PILL_X1 + p * 5
    const y1 = PILL_Y1 - p * 5
    const x2 = PILL_X2 + p * 17
    const y2 = PILL_Y2 - p * 17
    return `M ${x1.toFixed(2)} ${y1.toFixed(2)} L ${x2.toFixed(2)} ${y2.toFixed(2)}`
  })
  const orbCx = useTransform(orbSpring, (o) => ORB_CX + o * 19)
  const orbCy = useTransform(orbSpring, (o) => ORB_CY - o * 19)
  const orbR = useTransform(orbSpring, (o) => ORB_R + Math.max(0, o) * 2.3)

  const controlsRef = React.useRef<{
    v?: AnimationPlaybackControls
    pill?: AnimationPlaybackControls
    orb?: AnimationPlaybackControls
  }>({})
  const timersRef = React.useRef<ReturnType<typeof setTimeout>[]>([])

  const clearScheduled = React.useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id))
    timersRef.current = []
  }, [])

  const stopAll = React.useCallback(() => {
    clearScheduled()
    controlsRef.current.v?.stop()
    controlsRef.current.pill?.stop()
    controlsRef.current.orb?.stop()
  }, [clearScheduled])

  React.useEffect(() => {
    if (isStatic) {
      stopAll()
      vOffset.set(0)
      pillSpring.set(0)
      orbSpring.set(0)
    }
  }, [isStatic, stopAll, vOffset, pillSpring, orbSpring])

  React.useEffect(() => stopAll, [stopAll])

  const play = React.useCallback(
    (intensity = 1) => {
      if (isStatic) return
      const speed = timeScale > 0 ? timeScale : 1
      const boost = Math.min(2.4, Math.max(0.6, intensity))

      clearScheduled()

      // 1. Unified ↘ → ↗ silk stroke trace along the ribbon V (no blank frames)
      controlsRef.current.v?.stop()
      vOffset.set(0)
      controlsRef.current.v = animate(vOffset, -V_PERIOD, {
        duration: 0.6 / speed / (1 + (boost - 1) * 0.25),
        ease: [0.65, 0, 0.35, 1],
        onComplete: () => {
          vOffset.set(0)
        },
      })

      // 2. Lower 45° pill stretches forward ↗ to build liquid tension
      timersRef.current.push(
        setTimeout(() => {
          controlsRef.current.pill?.stop()
          controlsRef.current.pill = animate(pillSpring, 0, {
            type: "spring",
            velocity: 19 * boost * speed,
            stiffness: 220 * speed * speed,
            damping: 15 * speed,
            mass: 0.92,
            restDelta: 0.0005,
            restSpeed: 0.0005,
          })
        }, 140 / speed)
      )

      // 3. Upper-right orb launches forward ↗ and lands elastically back into place
      timersRef.current.push(
        setTimeout(() => {
          controlsRef.current.orb?.stop()
          controlsRef.current.orb = animate(orbSpring, 0, {
            type: "spring",
            velocity: 22 * boost * speed,
            stiffness: 230 * speed * speed,
            damping: 14.5 * speed,
            mass: 0.9,
            restDelta: 0.0005,
            restSpeed: 0.0005,
          })
        }, 215 / speed)
      )
    },
    [isStatic, timeScale, clearScheduled, vOffset, pillSpring, orbSpring]
  )

  React.useImperativeHandle(ref, () => ({ play }), [play])

  React.useEffect(() => {
    if (!playOnMount || isStatic) return
    const id = setTimeout(() => play(), 180)
    return () => clearTimeout(id)
  }, [playOnMount, isStatic, play])

  const handlePointerEnter = (e: React.PointerEvent<SVGSVGElement>) => {
    if (interactive) play()
    onPointerEnter?.(e)
  }

  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (interactive) play()
    onClick?.(e)
  }

  return (
    <svg
      viewBox="0 0 256 256"
      fill="none"
      aria-hidden={props["aria-label"] ? undefined : true}
      onPointerEnter={handlePointerEnter}
      onClick={handleClick}
      className={cn("overflow-visible", className)}
      {...props}
    >
      {/* Subtle ghost track keeps the silky V silhouette continuously anchored during stroke sweep */}
      <path
        d={VELVET_LOGO_V_PATH}
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        opacity={0.22}
      />

      {/* Active silk ribbon V stroke */}
      <motion.path
        d={VELVET_LOGO_V_PATH}
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={`${V_DASH_LEN} ${V_GAP_LEN}`}
        style={{ strokeDashoffset: vOffset }}
      />

      {/* Lower-left 45° shadcn anchor pill with forward ↗ liquid stretch */}
      <motion.path
        d={isStatic ? VELVET_LOGO_PILL_PATH : pillPath}
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />

      {/* Upper-right kinetic spring orb */}
      <motion.circle
        cx={isStatic ? ORB_CX : orbCx}
        cy={isStatic ? ORB_CY : orbCy}
        r={isStatic ? ORB_R : orbR}
        fill="currentColor"
      />
    </svg>
  )
}
