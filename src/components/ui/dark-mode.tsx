"use client"

import * as React from "react"
import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import {
  ThemeProvider as NextThemesProvider,
  useTheme,
  type ThemeProviderProps,
} from "next-themes"

import { cn } from "@/lib/utils"
import { useVelvetSpring } from "@/lib/motion"
import {
  resolveRadialOrigin,
  runRadialThemeTransition,
  type RadialOriginInput,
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export type DarkModeValue = "light" | "dark" | "system"
export type ResolvedDarkMode = "light" | "dark"

export interface DarkModeLabels {
  light?: string
  dark?: string
  system?: string
  ariaLabel?: string
  tooltipPrefix?: string
}

const DEFAULT_LABELS: Required<DarkModeLabels> = {
  light: "Light",
  dark: "Dark",
  system: "System",
  ariaLabel: "Toggle dark mode",
  tooltipPrefix: "Appearance",
}

const emptySubscribe = () => () => {}

/**
 * Drop-in Dark Mode provider wrapping `next-themes` with class-based theming,
 * OS preference tracking, and zero-flicker transitions.
 */
export function DarkModeProvider({
  children,
  attribute = "class",
  defaultTheme = "system",
  enableSystem = true,
  disableTransitionOnChange = true,
  ...props
}: ThemeProviderProps) {
  return (
    <NextThemesProvider
      attribute={attribute}
      defaultTheme={defaultTheme}
      enableSystem={enableSystem}
      disableTransitionOnChange={disableTransitionOnChange}
      {...props}
    >
      {children}
    </NextThemesProvider>
  )
}

function resolveModeSynchronously(next: DarkModeValue): ResolvedDarkMode {
  if (next === "dark" || next === "light") return next
  if (typeof window !== "undefined") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light"
  }
  return "light"
}

function applyDarkClassSynchronously(resolved: ResolvedDarkMode) {
  if (typeof document === "undefined") return
  const root = document.documentElement
  root.classList.toggle("dark", resolved === "dark")
  root.classList.toggle("light", resolved === "light")
  root.style.colorScheme = resolved
}

export interface UseDarkModeReturn {
  mode: DarkModeValue
  resolvedMode: ResolvedDarkMode
  systemMode: ResolvedDarkMode
  mounted: boolean
  setDarkMode: (
    next: DarkModeValue,
    options?: { origin?: RadialOriginInput; animate?: boolean }
  ) => void
  toggleDarkMode: (options?: {
    origin?: RadialOriginInput
    animate?: boolean
  }) => void
}

/**
 * Ergonomic Dark Mode hook with radial View Transition support.
 * Synchronously updates `.dark` and `color-scheme` inside `startViewTransition`
 * so the circular reveal snapshot is always crisp and glitch-free.
 */
export function useDarkMode(): UseDarkModeReturn {
  const { theme, resolvedTheme, systemTheme, setTheme } = useTheme()
  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )

  const mode: DarkModeValue = mounted
    ? theme === "light" || theme === "dark" || theme === "system"
      ? theme
      : "system"
    : "system"

  const resolvedMode: ResolvedDarkMode =
    mounted && resolvedTheme === "dark" ? "dark" : "light"

  const systemMode: ResolvedDarkMode =
    mounted && systemTheme === "dark" ? "dark" : "light"

  const setDarkMode = React.useCallback(
    (
      next: DarkModeValue,
      options?: { origin?: RadialOriginInput; animate?: boolean }
    ) => {
      const nextResolved = resolveModeSynchronously(next)
      const currentResolved =
        typeof document !== "undefined" &&
        document.documentElement.classList.contains("dark")
          ? "dark"
          : "light"

      // Only play the radial wave when the visible appearance actually changes
      const shouldAnimate =
        (options?.animate ?? true) && nextResolved !== currentResolved

      runRadialThemeTransition(
        () => {
          applyDarkClassSynchronously(nextResolved)
          setTheme(next)
        },
        {
          origin: options?.origin,
          disabled: !shouldAnimate,
        }
      )
    },
    [setTheme]
  )

  const toggleDarkMode = React.useCallback(
    (options?: { origin?: RadialOriginInput; animate?: boolean }) => {
      const target: DarkModeValue = resolvedMode === "dark" ? "light" : "dark"
      setDarkMode(target, options)
    },
    [resolvedMode, setDarkMode]
  )

  return {
    mode,
    resolvedMode,
    systemMode,
    mounted,
    setDarkMode,
    toggleDarkMode,
  }
}

export interface ModeToggleProps {
  /**
   * `"dropdown"` exposes explicit Light, Dark, and System choices.
   * `"cycle"` flips directly between Light and Dark on a single click.
   * @default "dropdown"
   */
  variant?: "dropdown" | "cycle"
  /** Align dropdown popover relative to trigger. @default "end" */
  align?: "start" | "center" | "end"
  /** Button size variant. @default "icon-sm" */
  size?: "icon-xs" | "icon-sm" | "icon"
  /** Show tooltip on hover. @default true */
  showTooltip?: boolean
  /** Localized or custom labels. */
  labels?: DarkModeLabels
  className?: string
}

/**
 * Compact dark mode toggle button supporting Light, Dark, and System modes
 * with a radial circular reveal expanding from the clicked trigger or menu item.
 */
export function ModeToggle({
  variant = "dropdown",
  align = "end",
  size = "icon-sm",
  showTooltip = true,
  labels,
  className,
}: ModeToggleProps) {
  const { mode, resolvedMode, systemMode, setDarkMode, toggleDarkMode } =
    useDarkMode()
  const spring = useVelvetSpring("snappy")
  const triggerRef = React.useRef<HTMLButtonElement | null>(null)
  const itemOriginRef = React.useRef<RadialOriginPoint | undefined>(undefined)

  const copy = { ...DEFAULT_LABELS, ...labels }

  const activeLabel =
    mode === "dark"
      ? copy.dark
      : mode === "light"
        ? copy.light
        : `${copy.system} (${systemMode === "dark" ? copy.dark : copy.light})`

  const iconKey =
    variant === "cycle"
      ? resolvedMode
      : mode === "dark"
        ? "dark"
        : mode === "light"
          ? "light"
          : "system"

  const iconGlyph = (
    <AnimatePresence mode="wait" initial={false}>
      {iconKey === "dark" ? (
        <motion.span
          key="moon"
          initial={{ opacity: 0, rotate: -30, scale: 0.72 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 30, scale: 0.72 }}
          transition={spring}
          className="flex items-center justify-center"
        >
          <MoonIcon />
        </motion.span>
      ) : iconKey === "light" ? (
        <motion.span
          key="sun"
          initial={{ opacity: 0, rotate: 30, scale: 0.72 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: -30, scale: 0.72 }}
          transition={spring}
          className="flex items-center justify-center"
        >
          <SunIcon />
        </motion.span>
      ) : (
        <motion.span
          key="system"
          initial={{ opacity: 0, scale: 0.78 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.78 }}
          transition={spring}
          className="flex items-center justify-center"
        >
          <MonitorIcon />
        </motion.span>
      )}
    </AnimatePresence>
  )

  if (variant === "cycle") {
    const button = (
      <Button
        ref={triggerRef}
        variant="outline"
        size={size}
        aria-label={copy.ariaLabel}
        className={cn("relative overflow-hidden", className)}
        onClick={(e) => {
          toggleDarkMode({
            origin: resolveRadialOrigin(e, triggerRef.current),
          })
        }}
      >
        {iconGlyph}
      </Button>
    )

    if (!showTooltip) return button
    return (
      <Tooltip>
        <TooltipTrigger render={button} />
        <TooltipContent side="bottom">
          {copy.tooltipPrefix}: {resolvedMode === "dark" ? copy.dark : copy.light}
        </TooltipContent>
      </Tooltip>
    )
  }

  const triggerButton = (
    <Button
      ref={triggerRef}
      variant="outline"
      size={size}
      aria-label={copy.ariaLabel}
      className={cn("relative overflow-hidden", className)}
    >
      {iconGlyph}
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
            {copy.tooltipPrefix}: {activeLabel}
          </TooltipContent>
        </Tooltip>
      ) : (
        <DropdownMenuTrigger render={triggerButton} />
      )}

      <DropdownMenuContent align={align} className="min-w-44">
        <DropdownMenuRadioGroup
          value={mode}
          onValueChange={(value) => {
            const origin = itemOriginRef.current ?? triggerRef.current
            itemOriginRef.current = undefined
            setDarkMode(value as DarkModeValue, { origin })
          }}
        >
          <DropdownMenuRadioItem
            value="light"
            onPointerDown={(e) => {
              itemOriginRef.current = resolveRadialOrigin(e, e.currentTarget)
            }}
          >
            <SunIcon className="size-4 text-muted-foreground" />
            <span>{copy.light}</span>
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem
            value="dark"
            onPointerDown={(e) => {
              itemOriginRef.current = resolveRadialOrigin(e, e.currentTarget)
            }}
          >
            <MoonIcon className="size-4 text-muted-foreground" />
            <span>{copy.dark}</span>
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem
            value="system"
            onPointerDown={(e) => {
              itemOriginRef.current = resolveRadialOrigin(e, e.currentTarget)
            }}
          >
            <MonitorIcon className="size-4 text-muted-foreground" />
            <span className="flex flex-1 items-center justify-between gap-3 whitespace-nowrap">
              <span>{copy.system}</span>
              <span className="shrink-0 text-[11px] text-muted-foreground">
                {systemMode === "dark" ? copy.dark : copy.light}
              </span>
            </span>
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export interface ModeSwitcherProps {
  labels?: DarkModeLabels
  className?: string
}

/**
 * Three-state segmented appearance switcher for settings panels and preferences.
 * Expands a radial appearance transition directly from the clicked segment.
 */
export function ModeSwitcher({ labels, className }: ModeSwitcherProps) {
  const { mode, setDarkMode } = useDarkMode()
  const copy = { ...DEFAULT_LABELS, ...labels }
  const originRef = React.useRef<RadialOriginPoint | undefined>(undefined)

  return (
    <Tabs
      value={mode}
      onValueChange={(value) => {
        const origin = originRef.current
        originRef.current = undefined
        setDarkMode(value as DarkModeValue, { origin })
      }}
      className={className}
    >
      <TabsList aria-label={copy.ariaLabel} className="h-9">
        <TabsTrigger
          value="light"
          className="gap-1.5 px-3 text-xs"
          onPointerDown={(e) => {
            originRef.current = resolveRadialOrigin(e, e.currentTarget)
          }}
        >
          <SunIcon className="size-3.5" />
          <span>{copy.light}</span>
        </TabsTrigger>
        <TabsTrigger
          value="dark"
          className="gap-1.5 px-3 text-xs"
          onPointerDown={(e) => {
            originRef.current = resolveRadialOrigin(e, e.currentTarget)
          }}
        >
          <MoonIcon className="size-3.5" />
          <span>{copy.dark}</span>
        </TabsTrigger>
        <TabsTrigger
          value="system"
          className="gap-1.5 px-3 text-xs"
          onPointerDown={(e) => {
            originRef.current = resolveRadialOrigin(e, e.currentTarget)
          }}
        >
          <MonitorIcon className="size-3.5" />
          <span>{copy.system}</span>
        </TabsTrigger>
      </TabsList>
    </Tabs>
  )
}
