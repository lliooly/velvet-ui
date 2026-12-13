"use client"

import { flushSync } from "react-dom"

export interface RadialOriginPoint {
  x: number
  y: number
}

export type RadialOriginInput =
  | RadialOriginPoint
  | HTMLElement
  | EventTarget
  | null
  | undefined

export interface RadialThemeTransitionOptions {
  /**
   * Coordinates or element where the radial reveal wave originates.
   * Accepts `{ x, y }`, an HTMLElement, or falls back to viewport center.
   */
  origin?: RadialOriginInput
  /** Duration of the radial reveal in milliseconds. @default 520 */
  duration?: number
  /** CSS easing curve for the expanding clip-path circle. */
  easing?: string
  /** Set true to skip the radial reveal and apply immediately. */
  disabled?: boolean
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (updateCallback: () => void | Promise<void>) => {
    ready: Promise<void>
    finished: Promise<void>
    updateCallbackDone: Promise<void>
    skipTransition?: () => void
  }
}

const DEFAULT_EASING = "cubic-bezier(0.22, 1, 0.36, 1)"
const TRANSITION_ATTR = "data-velvet-theme-transition"

function isOriginPoint(value: unknown): value is RadialOriginPoint {
  return (
    typeof value === "object" &&
    value !== null &&
    "x" in value &&
    "y" in value &&
    typeof (value as RadialOriginPoint).x === "number" &&
    typeof (value as RadialOriginPoint).y === "number"
  )
}

/**
 * Resolves exact viewport coordinates from a pointer/mouse event or fallback element.
 * Handles keyboard-triggered clicks (where clientX/clientY are 0) by falling back
 * to the element's bounding box center.
 */
export function resolveRadialOrigin(
  event?: {
    clientX?: number
    clientY?: number
    currentTarget?: EventTarget | null
    target?: EventTarget | null
  } | null,
  fallbackElement?: HTMLElement | null
): RadialOriginPoint | undefined {
  if (
    event &&
    typeof event.clientX === "number" &&
    typeof event.clientY === "number" &&
    (event.clientX !== 0 || event.clientY !== 0)
  ) {
    return { x: event.clientX, y: event.clientY }
  }

  const candidate =
    fallbackElement ??
    (event?.currentTarget instanceof HTMLElement
      ? event.currentTarget
      : event?.target instanceof HTMLElement
        ? event.target
        : null)

  if (candidate) {
    const rect = candidate.getBoundingClientRect()
    if (rect.width > 0 || rect.height > 0) {
      return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      }
    }
  }

  return undefined
}

function getCoordinates(origin?: RadialOriginInput): RadialOriginPoint {
  if (typeof window === "undefined") {
    return { x: 0, y: 0 }
  }

  if (isOriginPoint(origin)) {
    return origin
  }

  if (origin instanceof HTMLElement) {
    const rect = origin.getBoundingClientRect()
    if (rect.width > 0 || rect.height > 0) {
      return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      }
    }
  }

  return {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
  }
}

/**
 * Runs a DOM / React state update wrapped in a smooth radial View Transition
 * expanding outward from the clicked button, swatch, or dropdown item.
 *
 * Gracefully degrades to an immediate update when View Transitions are unsupported
 * or when `prefers-reduced-motion: reduce` is enabled.
 */
export function runRadialThemeTransition(
  update: () => void,
  options: RadialThemeTransitionOptions = {}
): void {
  const {
    origin,
    duration = 520,
    easing = DEFAULT_EASING,
    disabled = false,
  } = options

  if (typeof window === "undefined" || typeof document === "undefined") {
    update()
    return
  }

  const doc = document as DocumentWithViewTransition
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches

  if (disabled || prefersReducedMotion || !doc.startViewTransition) {
    update()
    return
  }

  const { x, y } = getCoordinates(origin)
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  )

  const root = document.documentElement
  root.setAttribute(TRANSITION_ATTR, "radial")

  let transition: ReturnType<NonNullable<DocumentWithViewTransition["startViewTransition"]>>
  try {
    transition = doc.startViewTransition(() => {
      flushSync(() => {
        update()
      })
    })
  } catch {
    root.removeAttribute(TRANSITION_ATTR)
    update()
    return
  }

  transition.ready
    .then(() => {
      root.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration,
          easing,
          pseudoElement: "::view-transition-new(root)",
        }
      )
    })
    .catch(() => {
      // Ignore skipped or interrupted transitions during rapid toggles
    })

  transition.finished
    .finally(() => {
      root.removeAttribute(TRANSITION_ATTR)
    })
    .catch(() => {
      // Ignore abort errors on overlapping switches
    })
}
