"use client"

import * as React from "react"

import {
  runRadialThemeTransition,
  type RadialOriginInput,
} from "@/lib/theme-transition"

export type ColorModeId =
  | "neutral"
  | "blue"
  | "violet"
  | "emerald"
  | "amber"
  | "rose"
  | "orange"
  | "cyan"

export interface ColorModeTokens {
  primary: string
  primaryForeground: string
  ring: string
  sidebarPrimary: string
  sidebarPrimaryForeground: string
  chart1: string
  chart2: string
  chart3: string
  chart4: string
  chart5: string
}

export interface ColorModePreset {
  id: ColorModeId
  label: string
  /** Representative OKLCH swatch color shown in pickers */
  swatch: string
  /** Subtle dark-mode swatch color */
  darkSwatch: string
  light: ColorModeTokens
  dark: ColorModeTokens
}

export const COLOR_MODE_STORAGE_KEY = "velvet-color-mode"
export const COLOR_MODE_ATTRIBUTE = "data-accent"

export const COLOR_MODE_PRESETS: readonly [ColorModePreset, ...ColorModePreset[]] = [
  {
    id: "neutral",
    label: "Neutral",
    swatch: "oklch(0.205 0 0)",
    darkSwatch: "oklch(0.922 0 0)",
    light: {
      primary: "oklch(0.205 0 0)",
      primaryForeground: "oklch(0.985 0 0)",
      ring: "oklch(0.708 0 0)",
      sidebarPrimary: "oklch(0.205 0 0)",
      sidebarPrimaryForeground: "oklch(0.985 0 0)",
      chart1: "oklch(0.87 0 0)",
      chart2: "oklch(0.556 0 0)",
      chart3: "oklch(0.439 0 0)",
      chart4: "oklch(0.371 0 0)",
      chart5: "oklch(0.269 0 0)",
    },
    dark: {
      primary: "oklch(0.922 0 0)",
      primaryForeground: "oklch(0.205 0 0)",
      ring: "oklch(0.556 0 0)",
      sidebarPrimary: "oklch(0.922 0 0)",
      sidebarPrimaryForeground: "oklch(0.205 0 0)",
      chart1: "oklch(0.87 0 0)",
      chart2: "oklch(0.556 0 0)",
      chart3: "oklch(0.439 0 0)",
      chart4: "oklch(0.371 0 0)",
      chart5: "oklch(0.269 0 0)",
    },
  },
  {
    id: "blue",
    label: "Blue",
    swatch: "oklch(0.546 0.225 262.88)",
    darkSwatch: "oklch(0.67 0.19 258)",
    light: {
      primary: "oklch(0.51 0.225 262.88)",
      primaryForeground: "oklch(0.985 0.005 260)",
      ring: "oklch(0.62 0.18 262.88)",
      sidebarPrimary: "oklch(0.51 0.225 262.88)",
      sidebarPrimaryForeground: "oklch(0.985 0.005 260)",
      chart1: "oklch(0.81 0.11 252)",
      chart2: "oklch(0.68 0.17 258)",
      chart3: "oklch(0.56 0.21 262)",
      chart4: "oklch(0.47 0.20 264)",
      chart5: "oklch(0.39 0.15 265)",
    },
    dark: {
      primary: "oklch(0.67 0.185 258)",
      primaryForeground: "oklch(0.15 0.025 262)",
      ring: "oklch(0.62 0.18 258)",
      sidebarPrimary: "oklch(0.67 0.185 258)",
      sidebarPrimaryForeground: "oklch(0.15 0.025 262)",
      chart1: "oklch(0.81 0.11 252)",
      chart2: "oklch(0.70 0.16 257)",
      chart3: "oklch(0.60 0.20 262)",
      chart4: "oklch(0.50 0.20 264)",
      chart5: "oklch(0.41 0.15 265)",
    },
  },
  {
    id: "violet",
    label: "Violet",
    swatch: "oklch(0.54 0.24 292)",
    darkSwatch: "oklch(0.70 0.19 292)",
    light: {
      primary: "oklch(0.50 0.24 292)",
      primaryForeground: "oklch(0.985 0.006 292)",
      ring: "oklch(0.62 0.20 292)",
      sidebarPrimary: "oklch(0.50 0.24 292)",
      sidebarPrimaryForeground: "oklch(0.985 0.006 292)",
      chart1: "oklch(0.81 0.11 292)",
      chart2: "oklch(0.69 0.18 292)",
      chart3: "oklch(0.57 0.23 292)",
      chart4: "oklch(0.47 0.22 292)",
      chart5: "oklch(0.39 0.17 292)",
    },
    dark: {
      primary: "oklch(0.70 0.185 292)",
      primaryForeground: "oklch(0.15 0.025 292)",
      ring: "oklch(0.64 0.18 292)",
      sidebarPrimary: "oklch(0.70 0.185 292)",
      sidebarPrimaryForeground: "oklch(0.15 0.025 292)",
      chart1: "oklch(0.82 0.11 292)",
      chart2: "oklch(0.71 0.17 292)",
      chart3: "oklch(0.60 0.22 292)",
      chart4: "oklch(0.50 0.21 292)",
      chart5: "oklch(0.41 0.16 292)",
    },
  },
  {
    id: "emerald",
    label: "Emerald",
    swatch: "oklch(0.53 0.15 162)",
    darkSwatch: "oklch(0.73 0.16 162)",
    light: {
      primary: "oklch(0.48 0.145 162)",
      primaryForeground: "oklch(0.985 0.006 162)",
      ring: "oklch(0.60 0.14 162)",
      sidebarPrimary: "oklch(0.48 0.145 162)",
      sidebarPrimaryForeground: "oklch(0.985 0.006 162)",
      chart1: "oklch(0.82 0.11 162)",
      chart2: "oklch(0.70 0.15 162)",
      chart3: "oklch(0.58 0.15 162)",
      chart4: "oklch(0.47 0.13 162)",
      chart5: "oklch(0.38 0.10 162)",
    },
    dark: {
      primary: "oklch(0.73 0.155 162)",
      primaryForeground: "oklch(0.15 0.025 162)",
      ring: "oklch(0.66 0.14 162)",
      sidebarPrimary: "oklch(0.73 0.155 162)",
      sidebarPrimaryForeground: "oklch(0.15 0.025 162)",
      chart1: "oklch(0.84 0.11 162)",
      chart2: "oklch(0.73 0.15 162)",
      chart3: "oklch(0.61 0.15 162)",
      chart4: "oklch(0.50 0.13 162)",
      chart5: "oklch(0.40 0.10 162)",
    },
  },
  {
    id: "amber",
    label: "Amber",
    swatch: "oklch(0.66 0.16 68)",
    darkSwatch: "oklch(0.78 0.165 72)",
    light: {
      primary: "oklch(0.51 0.145 55)",
      primaryForeground: "oklch(0.985 0.008 70)",
      ring: "oklch(0.66 0.15 62)",
      sidebarPrimary: "oklch(0.51 0.145 55)",
      sidebarPrimaryForeground: "oklch(0.985 0.008 70)",
      chart1: "oklch(0.84 0.13 78)",
      chart2: "oklch(0.75 0.16 70)",
      chart3: "oklch(0.64 0.16 62)",
      chart4: "oklch(0.53 0.14 54)",
      chart5: "oklch(0.43 0.11 48)",
    },
    dark: {
      primary: "oklch(0.78 0.165 72)",
      primaryForeground: "oklch(0.17 0.03 55)",
      ring: "oklch(0.72 0.15 68)",
      sidebarPrimary: "oklch(0.78 0.165 72)",
      sidebarPrimaryForeground: "oklch(0.17 0.03 55)",
      chart1: "oklch(0.86 0.13 80)",
      chart2: "oklch(0.78 0.16 72)",
      chart3: "oklch(0.68 0.16 64)",
      chart4: "oklch(0.56 0.14 55)",
      chart5: "oklch(0.45 0.11 48)",
    },
  },
  {
    id: "rose",
    label: "Rose",
    swatch: "oklch(0.58 0.22 16)",
    darkSwatch: "oklch(0.70 0.195 16)",
    light: {
      primary: "oklch(0.51 0.215 16)",
      primaryForeground: "oklch(0.985 0.006 16)",
      ring: "oklch(0.64 0.19 16)",
      sidebarPrimary: "oklch(0.51 0.215 16)",
      sidebarPrimaryForeground: "oklch(0.985 0.006 16)",
      chart1: "oklch(0.81 0.11 16)",
      chart2: "oklch(0.70 0.17 16)",
      chart3: "oklch(0.58 0.21 16)",
      chart4: "oklch(0.48 0.20 16)",
      chart5: "oklch(0.39 0.16 16)",
    },
    dark: {
      primary: "oklch(0.70 0.195 16)",
      primaryForeground: "oklch(0.16 0.025 16)",
      ring: "oklch(0.64 0.18 16)",
      sidebarPrimary: "oklch(0.70 0.195 16)",
      sidebarPrimaryForeground: "oklch(0.16 0.025 16)",
      chart1: "oklch(0.83 0.11 16)",
      chart2: "oklch(0.72 0.17 16)",
      chart3: "oklch(0.61 0.21 16)",
      chart4: "oklch(0.51 0.20 16)",
      chart5: "oklch(0.41 0.16 16)",
    },
  },
  {
    id: "orange",
    label: "Orange",
    swatch: "oklch(0.62 0.195 41)",
    darkSwatch: "oklch(0.73 0.185 46)",
    light: {
      primary: "oklch(0.52 0.19 38)",
      primaryForeground: "oklch(0.985 0.006 42)",
      ring: "oklch(0.66 0.17 42)",
      sidebarPrimary: "oklch(0.52 0.19 38)",
      sidebarPrimaryForeground: "oklch(0.985 0.006 42)",
      chart1: "oklch(0.83 0.12 52)",
      chart2: "oklch(0.73 0.17 46)",
      chart3: "oklch(0.62 0.19 41)",
      chart4: "oklch(0.52 0.18 37)",
      chart5: "oklch(0.42 0.14 34)",
    },
    dark: {
      primary: "oklch(0.73 0.185 46)",
      primaryForeground: "oklch(0.16 0.028 38)",
      ring: "oklch(0.68 0.17 44)",
      sidebarPrimary: "oklch(0.73 0.185 46)",
      sidebarPrimaryForeground: "oklch(0.16 0.028 38)",
      chart1: "oklch(0.85 0.12 54)",
      chart2: "oklch(0.75 0.17 48)",
      chart3: "oklch(0.65 0.19 42)",
      chart4: "oklch(0.54 0.18 38)",
      chart5: "oklch(0.44 0.14 34)",
    },
  },
  {
    id: "cyan",
    label: "Cyan",
    swatch: "oklch(0.58 0.13 215)",
    darkSwatch: "oklch(0.74 0.14 212)",
    light: {
      primary: "oklch(0.49 0.125 218)",
      primaryForeground: "oklch(0.985 0.006 215)",
      ring: "oklch(0.62 0.125 215)",
      sidebarPrimary: "oklch(0.49 0.125 218)",
      sidebarPrimaryForeground: "oklch(0.985 0.006 215)",
      chart1: "oklch(0.83 0.10 208)",
      chart2: "oklch(0.72 0.13 212)",
      chart3: "oklch(0.60 0.13 216)",
      chart4: "oklch(0.49 0.12 220)",
      chart5: "oklch(0.39 0.09 224)",
    },
    dark: {
      primary: "oklch(0.74 0.14 212)",
      primaryForeground: "oklch(0.15 0.025 218)",
      ring: "oklch(0.68 0.13 214)",
      sidebarPrimary: "oklch(0.74 0.14 212)",
      sidebarPrimaryForeground: "oklch(0.15 0.025 218)",
      chart1: "oklch(0.85 0.10 208)",
      chart2: "oklch(0.74 0.14 212)",
      chart3: "oklch(0.63 0.13 216)",
      chart4: "oklch(0.52 0.12 220)",
      chart5: "oklch(0.41 0.09 224)",
    },
  },
] as const

const PRESET_MAP = new Map<ColorModeId, ColorModePreset>(
  COLOR_MODE_PRESETS.map((preset) => [preset.id, preset])
)

export function isColorModeId(value: string | null | undefined): value is ColorModeId {
  return typeof value === "string" && PRESET_MAP.has(value as ColorModeId)
}

export function getColorModePreset(id: ColorModeId): ColorModePreset {
  return PRESET_MAP.get(id) ?? COLOR_MODE_PRESETS[0]
}

/**
 * Generates copy-pasteable CSS custom properties for static shadcn-style integration.
 */
export function generateColorModeCss(id: ColorModeId): string {
  const preset = getColorModePreset(id)
  return `/* Velvet Color Mode: ${preset.label} */
:root {
  --primary: ${preset.light.primary};
  --primary-foreground: ${preset.light.primaryForeground};
  --ring: ${preset.light.ring};
  --sidebar-primary: ${preset.light.sidebarPrimary};
  --sidebar-primary-foreground: ${preset.light.sidebarPrimaryForeground};
  --chart-1: ${preset.light.chart1};
  --chart-2: ${preset.light.chart2};
  --chart-3: ${preset.light.chart3};
  --chart-4: ${preset.light.chart4};
  --chart-5: ${preset.light.chart5};
}

.dark {
  --primary: ${preset.dark.primary};
  --primary-foreground: ${preset.dark.primaryForeground};
  --ring: ${preset.dark.ring};
  --sidebar-primary: ${preset.dark.sidebarPrimary};
  --sidebar-primary-foreground: ${preset.dark.sidebarPrimaryForeground};
  --chart-1: ${preset.dark.chart1};
  --chart-2: ${preset.dark.chart2};
  --chart-3: ${preset.dark.chart3};
  --chart-4: ${preset.dark.chart4};
  --chart-5: ${preset.dark.chart5};
}`
}

/**
 * Minimal anti-FOUC inline script for `<head>` so persisted accent tokens apply
 * before first paint when using runtime ColorModeProvider.
 */
export const COLOR_MODE_INIT_SCRIPT = `(function(){try{var v=localStorage.getItem("${COLOR_MODE_STORAGE_KEY}");if(v&&v!=="neutral"){document.documentElement.setAttribute("${COLOR_MODE_ATTRIBUTE}",v);}}catch(e){}})();`

function applyColorModeToDocument(id: ColorModeId) {
  if (typeof document === "undefined") return
  const root = document.documentElement
  if (id === "neutral") {
    root.removeAttribute(COLOR_MODE_ATTRIBUTE)
  } else {
    root.setAttribute(COLOR_MODE_ATTRIBUTE, id)
  }
}

export interface ColorModeContextValue {
  colorMode: ColorModeId
  preset: ColorModePreset
  presets: readonly ColorModePreset[]
  mounted: boolean
  setColorMode: (
    next: ColorModeId,
    options?: { origin?: RadialOriginInput; animate?: boolean }
  ) => void
}

const ColorModeContext = React.createContext<ColorModeContextValue | null>(null)

export interface ColorModeProviderProps {
  children: React.ReactNode
  defaultColorMode?: ColorModeId
  storageKey?: string
}

const emptySubscribe = () => () => {}
const colorModeListeners = new Set<() => void>()

function emitColorModeChange() {
  for (const listener of colorModeListeners) {
    listener()
  }
}

function readStoredColorMode(
  storageKey: string,
  fallback: ColorModeId
): ColorModeId {
  if (typeof window === "undefined") return fallback
  try {
    const stored = window.localStorage.getItem(storageKey)
    if (isColorModeId(stored)) return stored
  } catch {
    // Ignore blocked storage
  }
  return fallback
}

export function ColorModeProvider({
  children,
  defaultColorMode = "neutral",
  storageKey = COLOR_MODE_STORAGE_KEY,
}: ColorModeProviderProps) {
  const [memoryColorMode, setMemoryColorMode] =
    React.useState<ColorModeId>(defaultColorMode)

  const subscribe = React.useCallback(
    (onStoreChange: () => void) => {
      colorModeListeners.add(onStoreChange)
      const onStorage = (event: StorageEvent) => {
        if (event.key === storageKey || event.key === null) {
          onStoreChange()
        }
      }
      window.addEventListener("storage", onStorage)
      return () => {
        colorModeListeners.delete(onStoreChange)
        window.removeEventListener("storage", onStorage)
      }
    },
    [storageKey]
  )

  const colorMode = React.useSyncExternalStore(
    subscribe,
    () => readStoredColorMode(storageKey, memoryColorMode),
    () => defaultColorMode
  )

  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )

  // Keep DOM attribute synchronized with active color mode
  React.useEffect(() => {
    applyColorModeToDocument(colorMode)
  }, [colorMode])

  const setColorMode = React.useCallback(
    (
      next: ColorModeId,
      options?: { origin?: RadialOriginInput; animate?: boolean }
    ) => {
      if (next === colorMode) return
      const shouldAnimate = options?.animate ?? true

      const commit = () => {
        applyColorModeToDocument(next)
        setMemoryColorMode(next)
        try {
          if (next === defaultColorMode && next === "neutral") {
            window.localStorage.removeItem(storageKey)
          } else {
            window.localStorage.setItem(storageKey, next)
          }
        } catch {
          // Ignore storage quota / privacy mode restrictions
        }
        emitColorModeChange()
      }

      runRadialThemeTransition(commit, {
        origin: options?.origin,
        disabled: !shouldAnimate,
      })
    },
    [colorMode, defaultColorMode, storageKey]
  )

  const value = React.useMemo<ColorModeContextValue>(
    () => ({
      colorMode,
      preset: getColorModePreset(colorMode),
      presets: COLOR_MODE_PRESETS,
      mounted,
      setColorMode,
    }),
    [colorMode, mounted, setColorMode]
  )

  return (
    <ColorModeContext.Provider value={value}>
      {children}
    </ColorModeContext.Provider>
  )
}

export function useColorMode(): ColorModeContextValue {
  const ctx = React.useContext(ColorModeContext)
  if (!ctx) {
    throw new Error("useColorMode must be used within a ColorModeProvider.")
  }
  return ctx
}
