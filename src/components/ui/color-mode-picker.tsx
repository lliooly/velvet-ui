"use client"

import * as React from "react"
import { PaletteIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { cn } from "@/lib/utils"
import {
  useColorMode,
  type ColorModeId,
  type ColorModePreset,
} from "@/lib/color-mode"
import { useVelvetSpring } from "@/lib/motion"
import {
  resolveRadialOrigin,
  type RadialOriginPoint,
} from "@/lib/theme-transition"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export interface ColorModePickerLabels {
  ariaLabel?: string
  tooltipPrefix?: string
  presets?: Partial<Record<ColorModeId, string>>
}

/**
 * Handcrafted organic geometric silhouettes for each accent preset (24×24 viewBox).
 * Intentionally avoids plain circles so every theme carries a playful, recognizable
 * design-token shape (squircle, diamond, clover, rounded triangle, hexagon, blossom, star, pentagon).
 */
const COLOR_SWATCH_PATHS: Record<ColorModeId, string> = {
  // Soft squircle
  neutral:
    "M 12.00 3.00 C 19.74 3.00 21.00 4.26 21.00 12.00 C 21.00 19.74 19.74 21.00 12.00 21.00 C 4.26 21.00 3.00 19.74 3.00 12.00 C 3.00 4.26 4.26 3.00 12.00 3.00 Z",
  // Rounded diamond
  blue: "M 9.95 3.05 Q 12.00 1.00 14.05 3.05 L 20.95 9.95 Q 23.00 12.00 20.95 14.05 L 14.05 20.95 Q 12.00 23.00 9.95 20.95 L 3.05 14.05 Q 1.00 12.00 3.05 9.95 Z",
  // 4-petal clover blossom
  violet:
    "M 20.06 3.94 C 23.54 7.42 19.00 8.98 19.00 12.00 C 19.00 15.02 23.54 16.58 20.06 20.06 C 16.58 23.54 15.02 19.00 12.00 19.00 C 8.98 19.00 7.42 23.54 3.94 20.06 C 0.46 16.58 5.00 15.02 5.00 12.00 C 5.00 8.98 0.46 7.42 3.94 3.94 C 7.42 0.46 8.98 5.00 12.00 5.00 C 15.02 5.00 16.58 0.46 20.06 3.94 Z",
  // Rounded equilateral triangle
  emerald:
    "M 9.06 5.62 Q 12.00 0.53 14.94 5.62 L 20.83 15.83 Q 23.78 20.92 17.89 20.92 L 6.11 20.92 Q 0.22 20.92 3.17 15.83 Z",
  // Rounded hexagon
  amber:
    "M 10.75 2.22 Q 12.00 1.50 13.25 2.22 L 19.84 6.03 Q 21.09 6.75 21.09 8.19 L 21.09 15.81 Q 21.09 17.25 19.84 17.97 L 13.25 21.78 Q 12.00 22.50 10.75 21.78 L 4.16 17.97 Q 2.91 17.25 2.91 15.81 L 2.91 8.19 Q 2.91 6.75 4.16 6.03 Z",
  // 6-petal blossom flower
  rose: "M 12.00 1.80 C 14.99 1.80 13.67 5.11 15.40 6.11 C 17.13 7.11 19.34 4.31 20.83 6.90 C 22.33 9.49 18.80 10.01 18.80 12.00 C 18.80 13.99 22.33 14.51 20.83 17.10 C 19.34 19.69 17.13 16.89 15.40 17.89 C 13.67 18.89 14.99 22.20 12.00 22.20 C 9.01 22.20 10.33 18.89 8.60 17.89 C 6.87 16.89 4.66 19.69 3.17 17.10 C 1.67 14.51 5.20 13.99 5.20 12.00 C 5.20 10.01 1.67 9.49 3.17 6.90 C 4.66 4.31 6.87 7.11 8.60 6.11 C 10.33 5.11 9.01 1.80 12.00 1.80 Z",
  // Soft 4-point sparkle star
  orange:
    "M 12.00 1.60 C 15.59 1.60 14.73 6.39 16.17 7.83 C 17.61 9.27 22.40 8.41 22.40 12.00 C 22.40 15.59 17.61 14.73 16.17 16.17 C 14.73 17.61 15.59 22.40 12.00 22.40 C 8.41 22.40 9.27 17.61 7.83 16.17 C 6.39 14.73 1.60 15.59 1.60 12.00 C 1.60 8.41 6.39 9.27 7.83 7.83 C 9.27 6.39 8.41 1.60 12.00 1.60 Z",
  // Rounded pentagon
  cyan: "M 10.35 3.04 Q 12.00 1.84 13.65 3.04 L 20.72 8.18 Q 22.37 9.37 21.74 11.31 L 19.04 19.63 Q 18.41 21.56 16.37 21.56 L 7.63 21.56 Q 5.59 21.56 4.96 19.63 L 2.26 11.31 Q 1.63 9.37 3.28 8.18 Z",
}

export interface ColorSwatchGlyphProps {
  /** Accent preset determining the playful token silhouette. */
  id: ColorModeId
  /** CSS fill color (OKLCH swatch or CSS variable like `var(--primary)`). */
  color: string
  /** Show centered active checkmark inside the colored token. */
  checked?: boolean
  className?: string
}

/**
 * Playful non-circular colored shape token representing a Velvet accent preset.
 */
export function ColorSwatchGlyph({
  id,
  color,
  checked = false,
  className,
}: ColorSwatchGlyphProps) {
  const path = COLOR_SWATCH_PATHS[id] ?? COLOR_SWATCH_PATHS.neutral
  // Optically settle the checkmark in the triangle's lower centroid belly
  const checkOffsetY = id === "emerald" ? 1.4 : 0

  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn("size-4 shrink-0 overflow-visible", className)}
      style={{ forcedColorAdjust: "none" }}
    >
      <path
        d={path}
        fill={color}
        stroke="color-mix(in oklch, var(--foreground) 18%, transparent)"
        strokeWidth={1.25}
        strokeLinejoin="round"
      />
      {checked ? (
        <path
          d="M 8.2 12.4 L 10.9 15.1 L 16.1 9.5"
          transform={
            checkOffsetY !== 0 ? `translate(0 ${checkOffsetY})` : undefined
          }
          fill="none"
          stroke="white"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ filter: "drop-shadow(0 1px 1px rgba(0, 0, 0, 0.42))" }}
        />
      ) : null}
    </svg>
  )
}

function getPresetLabel(
  preset: ColorModePreset,
  labels?: ColorModePickerLabels
) {
  return labels?.presets?.[preset.id] ?? preset.label
}

export interface ColorModePickerProps {
  /** Align dropdown popover relative to trigger. @default "end" */
  align?: "start" | "center" | "end"
  /** `"icon"` renders a compact color dot button; `"compact"` includes the preset name. */
  variant?: "icon" | "compact"
  /** Show tooltip on hover. @default true */
  showTooltip?: boolean
  /** Localized or custom labels. */
  labels?: ColorModePickerLabels
  className?: string
}

/**
 * Compact accent color picker button + frosted dropdown menu.
 * Selecting any color preset expands a radial reveal wave right from the clicked option.
 */
export function ColorModePicker({
  align = "end",
  variant = "icon",
  showTooltip = true,
  labels,
  className,
}: ColorModePickerProps) {
  const { colorMode, preset, presets, setColorMode } = useColorMode()
  const spring = useVelvetSpring("snappy")
  const triggerRef = React.useRef<HTMLButtonElement | null>(null)
  const itemOriginRef = React.useRef<RadialOriginPoint | undefined>(undefined)

  const ariaLabel = labels?.ariaLabel ?? "Select accent color"
  const tooltipPrefix = labels?.tooltipPrefix ?? "Color"
  const activeName = getPresetLabel(preset, labels)

  const triggerButton =
    variant === "compact" ? (
      <Button
        ref={triggerRef}
        variant="outline"
        size="sm"
        aria-label={ariaLabel}
        className={cn("h-8 min-w-26 justify-start gap-2 px-2.5 text-xs", className)}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={colorMode}
            initial={{ scale: 0.68, rotate: -20, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            exit={{ scale: 0.68, rotate: 20, opacity: 0 }}
            transition={spring}
            className="inline-flex shrink-0 items-center justify-center"
          >
            <ColorSwatchGlyph
              id={colorMode}
              color="var(--primary)"
              className="size-3.5"
            />
          </motion.span>
        </AnimatePresence>
        <span className="truncate">{activeName}</span>
      </Button>
    ) : (
      <Button
        ref={triggerRef}
        variant="outline"
        size="icon-sm"
        aria-label={ariaLabel}
        className={cn("relative", className)}
      >
        <AnimatePresence mode="wait" initial={false}>
          {colorMode === "neutral" ? (
            <motion.span
              key="neutral"
              initial={{ scale: 0.72, rotate: -18, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              exit={{ scale: 0.72, rotate: 18, opacity: 0 }}
              transition={spring}
              className="inline-flex items-center justify-center"
            >
              <PaletteIcon className="size-4" />
            </motion.span>
          ) : (
            <motion.span
              key={colorMode}
              initial={{ scale: 0.65, rotate: -24, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              exit={{ scale: 0.65, rotate: 24, opacity: 0 }}
              transition={spring}
              className="inline-flex items-center justify-center"
            >
              <ColorSwatchGlyph
                id={colorMode}
                color="var(--primary)"
                className="size-4"
              />
            </motion.span>
          )}
        </AnimatePresence>
      </Button>
    )

  return (
    <DropdownMenu>
      {showTooltip ? (
        <Tooltip>
          <TooltipTrigger
            render={<DropdownMenuTrigger render={triggerButton} />}
          />
          <TooltipContent side="bottom">
            {tooltipPrefix}: {activeName}
          </TooltipContent>
        </Tooltip>
      ) : (
        <DropdownMenuTrigger render={triggerButton} />
      )}

      <DropdownMenuContent align={align} className="min-w-44">
        <DropdownMenuRadioGroup
          value={colorMode}
          onValueChange={(value) => {
            const origin = itemOriginRef.current ?? triggerRef.current
            itemOriginRef.current = undefined
            setColorMode(value as ColorModeId, { origin })
          }}
        >
          {presets.map((item) => (
            <DropdownMenuRadioItem
              key={item.id}
              value={item.id}
              onPointerDown={(e) => {
                itemOriginRef.current = resolveRadialOrigin(e, e.currentTarget)
              }}
            >
              <ColorSwatchGlyph
                id={item.id}
                color={item.swatch}
                className="size-4"
              />
              <span>{getPresetLabel(item, labels)}</span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export interface ColorModeSwatchesProps {
  /** Show text labels beside each swatch for accessibility and clarity. @default true */
  showLabels?: boolean
  /** Localized or custom labels. */
  labels?: ColorModePickerLabels
  className?: string
}

/**
 * Tactile inline color swatch strip for settings panels and theme customizers.
 * Clicking any swatch ripples the selected semantic palette across the page.
 */
export function ColorModeSwatches({
  showLabels = true,
  labels,
  className,
}: ColorModeSwatchesProps) {
  const { colorMode, presets, setColorMode } = useColorMode()
  const spring = useVelvetSpring("snappy")

  return (
    <div
      role="radiogroup"
      aria-label={labels?.ariaLabel ?? "Accent color presets"}
      className={cn("flex flex-wrap items-center gap-1.5", className)}
    >
      {presets.map((item) => {
        const active = item.id === colorMode
        const label = getPresetLabel(item, labels)

        return (
          <motion.button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={label}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            transition={spring}
            onClick={(e) => {
              setColorMode(item.id, {
                origin: resolveRadialOrigin(e, e.currentTarget),
              })
            }}
            className={cn(
              "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/45",
              active
                ? "border-primary bg-primary/10 text-foreground"
                : "border-border/80 bg-card/65 text-muted-foreground hover:border-border hover:text-foreground",
              !showLabels && "size-8 justify-center p-0"
            )}
          >
            <motion.span
              aria-hidden="true"
              animate={active ? { scale: 1.08, rotate: 0 } : { scale: 1, rotate: 0 }}
              transition={spring}
              className="inline-flex shrink-0 items-center justify-center"
            >
              <ColorSwatchGlyph
                id={item.id}
                color={item.swatch}
                checked={active}
                className="size-4"
              />
            </motion.span>
            {showLabels ? <span>{label}</span> : null}
          </motion.button>
        )
      })}
    </div>
  )
}
