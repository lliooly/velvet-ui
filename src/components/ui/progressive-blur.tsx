"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

export type ProgressiveBlurDirection = "top" | "bottom" | "left" | "right"

export interface ProgressiveBlurProps extends React.ComponentProps<"div"> {
  /** Edge where blur is strongest and fades inward */
  direction?: ProgressiveBlurDirection
  /** Peak backdrop blur radius in px at the anchored edge */
  blur?: number
  /** Number of overlapping stepped backdrop-filter layers (3–8) */
  layers?: number
  /** Adds a subtle matching background tint gradient for improved text legibility */
  tint?: boolean
}

const DIRECTION_TO_CSS: Record<ProgressiveBlurDirection, string> = {
  top: "to bottom",
  bottom: "to top",
  left: "to right",
  right: "to left",
}

const DEFAULT_STOPS = [
  { blurRatio: 0.04, solidEnd: 72, fadeEnd: 100, saturate: 1 },
  { blurRatio: 0.08, solidEnd: 58, fadeEnd: 88, saturate: 1 },
  { blurRatio: 0.16, solidEnd: 44, fadeEnd: 76, saturate: 1 },
  { blurRatio: 0.32, solidEnd: 30, fadeEnd: 62, saturate: 1.06 },
  { blurRatio: 0.6, solidEnd: 16, fadeEnd: 48, saturate: 1.08 },
  { blurRatio: 1, solidEnd: 4, fadeEnd: 32, saturate: 1.1 },
]

function computeLayerConfigs(layers: number, maxBlur: number) {
  const clamped = Math.max(3, Math.min(8, Math.round(layers)))
  if (clamped === 6) {
    return DEFAULT_STOPS.map((stop) => ({
      blurPx: Number((maxBlur * stop.blurRatio).toFixed(2)),
      solidEnd: stop.solidEnd,
      fadeEnd: stop.fadeEnd,
      saturate: stop.saturate,
    }))
  }

  return Array.from({ length: clamped }, (_, index) => {
    const t = index / (clamped - 1)
    const blurPx = Number((maxBlur * Math.pow(2, (t - 1) * 4.5)).toFixed(2))
    const solidEnd = Math.round(72 - t * 68)
    const fadeEnd = Math.round(100 - t * 68)
    const saturate = t > 0.5 ? Number((1 + (t - 0.5) * 0.2).toFixed(2)) : 1
    return { blurPx, solidEnd, fadeEnd, saturate }
  })
}

function ProgressiveBlur({
  direction = "top",
  blur = 20,
  layers = 6,
  tint = true,
  className,
  style,
  ...props
}: ProgressiveBlurProps) {
  const cssDirection = DIRECTION_TO_CSS[direction]
  const layerConfigs = React.useMemo(
    () => computeLayerConfigs(layers, blur),
    [layers, blur]
  )

  const positionClass =
    direction === "top"
      ? "inset-x-0 top-0 h-20"
      : direction === "bottom"
        ? "inset-x-0 bottom-0 h-20"
        : direction === "left"
          ? "inset-y-0 left-0 w-20"
          : "inset-y-0 right-0 w-20"

  return (
    <div
      data-slot="progressive-blur"
      data-direction={direction}
      aria-hidden="true"
      style={{
        contain: "layout style",
        transform: "translateZ(0)",
        ...style,
      }}
      className={cn(
        "pointer-events-none absolute z-0 overflow-hidden",
        positionClass,
        className
      )}
      {...props}
    >
      {layerConfigs.map((layer, idx) => {
        const filter =
          layer.saturate > 1
            ? `blur(${layer.blurPx}px) saturate(${layer.saturate})`
            : `blur(${layer.blurPx}px)`
        const mask = `linear-gradient(${cssDirection}, #000 0%, #000 ${layer.solidEnd}%, transparent ${layer.fadeEnd}%)`
        return (
          <div
            key={idx}
            data-slot="progressive-blur-layer"
            style={{
              backdropFilter: filter,
              WebkitBackdropFilter: filter,
              maskImage: mask,
              WebkitMaskImage: mask,
            }}
            className="pointer-events-none absolute inset-0"
          />
        )
      })}

      {tint ? (
        <div
          data-slot="progressive-blur-tint"
          style={{
            background: `linear-gradient(${cssDirection}, color-mix(in oklab, var(--background) 88%, transparent) 0%, color-mix(in oklab, var(--background) 68%, transparent) 34%, color-mix(in oklab, var(--background) 30%, transparent) 66%, color-mix(in oklab, var(--background) 8%, transparent) 86%, transparent 100%)`,
          }}
          className="pointer-events-none absolute inset-0"
        />
      ) : null}
    </div>
  )
}

export { ProgressiveBlur }
