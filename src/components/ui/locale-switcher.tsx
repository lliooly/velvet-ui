"use client"

import * as React from "react"
import { GlobeIcon, Loader2Icon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { cn } from "@/lib/utils"
import { useLocale } from "@/lib/i18n"
import { useVelvetSpring } from "@/lib/motion"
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

export interface LocaleSwitcherProps {
  /**
   * - `"icon"`: compact globe icon button
   * - `"compact"`: globe icon + short locale code (e.g. `EN`, `中`)
   * - `"full"`: globe icon + native endonym (e.g. `English`, `简体中文`)
   * @default "compact"
   */
  variant?: "icon" | "compact" | "full"
  /** Align dropdown popover relative to trigger. @default "end" */
  align?: "start" | "center" | "end"
  /** Show tooltip on hover. @default true */
  showTooltip?: boolean
  /** Accessible label for the switcher trigger. */
  ariaLabel?: string
  /** Optional tooltip prefix (e.g. `"Language"`). */
  tooltipPrefix?: string
  className?: string
}

/**
 * Tactile locale switcher displaying each language in its native endonym
 * (e.g. `English`, `简体中文`, `日本語`) with a subtle English reference subtitle.
 */
export function LocaleSwitcher({
  variant = "compact",
  align = "end",
  showTooltip = true,
  ariaLabel = "Select language",
  tooltipPrefix = "Language",
  className,
}: LocaleSwitcherProps) {
  const { locale, locales, localeInfo, isLoading, setLocale } = useLocale()
  const spring = useVelvetSpring("snappy")

  const displayLabel =
    variant === "full"
      ? localeInfo.name
      : (localeInfo.shortLabel ?? localeInfo.code.slice(0, 2).toUpperCase())

  const iconEl = isLoading ? (
    <Loader2Icon className="size-3.5 animate-spin text-muted-foreground" />
  ) : (
    <GlobeIcon className="size-3.5 text-muted-foreground" />
  )

  const triggerButton =
    variant === "icon" ? (
      <Button
        variant="outline"
        size="icon-sm"
        aria-label={ariaLabel}
        className={cn("relative", className)}
      >
        {iconEl}
      </Button>
    ) : (
      <Button
        variant="outline"
        size="sm"
        aria-label={ariaLabel}
        className={cn("h-8 gap-1.5 px-2.5 text-xs", className)}
      >
        {iconEl}
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={locale}
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={spring}
            className="inline-block font-medium whitespace-nowrap text-foreground"
          >
            {displayLabel}
          </motion.span>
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
            {tooltipPrefix}: {localeInfo.name}
          </TooltipContent>
        </Tooltip>
      ) : (
        <DropdownMenuTrigger render={triggerButton} />
      )}

      <DropdownMenuContent align={align} className="min-w-44">
        <DropdownMenuRadioGroup
          value={locale}
          onValueChange={(value) => {
            void setLocale(value)
          }}
        >
          {locales.map((item) => (
            <DropdownMenuRadioItem key={item.code} value={item.code}>
              <span className="flex flex-1 items-center justify-between gap-4 whitespace-nowrap">
                <span className="font-medium text-foreground">{item.name}</span>
                {item.englishName !== item.name ? (
                  <span className="shrink-0 text-[11px] text-muted-foreground">
                    {item.englishName}
                  </span>
                ) : null}
              </span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
