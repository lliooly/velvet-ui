"use client"

import * as React from "react"
import Link from "next/link"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PlayIcon,
  RocketIcon,
  ServerIcon,
  ShieldCheckIcon,
  SparklesIcon,
  TerminalSquareIcon,
} from "lucide-react"

import { SYSTEM_NAV, type NavItemKey } from "@/data/docs-nav"
import { useSiteLocale, useSiteTranslations } from "@/data/site-i18n"
import {
  CLI_AUTOMATION_SNIPPET,
  COLOR_MODE_ANTI_FOUC_SNIPPET,
  DARK_MODE_CSS_SNIPPET,
  DARK_MODE_LAYOUT_SNIPPET,
  DARK_MODE_USAGE_SNIPPET,
  LOCALIZATION_CATALOG_SNIPPET,
  LOCALIZATION_MOUNT_SNIPPET,
  LOCALIZATION_SSR_SNIPPET,
  PROGRESSIVE_BLUR_USAGE_CODE,
  SYSTEM_PACKAGE_IMPORTS,
} from "@/data/system-snippets"
import { type PackageManager } from "@/lib/cli-commands"
import { useVelvetMotion } from "@/lib/motion"
import {
  generateColorModeCss,
  useColorMode,
  type ColorModeId,
} from "@/lib/color-mode"
import {
  defineCatalog,
  defineMessages,
  I18nProvider,
  LocalizedText,
  useFormatter,
  useLocale,
  useTranslations,
} from "@/lib/i18n"
import { ProgressiveBlurDemo } from "@/components/demos/progressive-blur-demo"
import { CliCommand } from "@/components/docs/cli-command"
import { CodeBlock } from "@/components/docs/code-block"
import { ComponentPreview } from "@/components/docs/component-preview"
import { InstallationTabs } from "@/components/docs/installation-tabs"
import { PropsTable, type PropDoc } from "@/components/docs/props-table"
import { MotionLab } from "@/components/playground/motion-lab"
import { SpringShowcase } from "@/components/playground/spring-showcase"
import { Badge } from "@/components/ui/badge"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ColorModePicker,
  ColorModeSwatches,
  ColorSwatchGlyph,
} from "@/components/ui/color-mode-picker"
import {
  ModeSwitcher,
  ModeToggle,
  useDarkMode,
} from "@/components/ui/dark-mode"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { LocaleSwitcher } from "@/components/ui/locale-switcher"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Terminal,
  TerminalActions,
  TerminalContent,
  TerminalCopyButton,
  TerminalHeader,
  TerminalStatus,
  TerminalTitle,
} from "@/components/ui/terminal"

/* -------------------------------------------------------------------------- */
/* Shared System Layout Frame                                                 */
/* -------------------------------------------------------------------------- */

function SystemPageFrame({
  activeKey,
  title,
  description,
  children,
}: {
  activeKey: NavItemKey
  title: string
  description: string
  children: React.ReactNode
}) {
  const tNav = useSiteTranslations("nav")
  const index = SYSTEM_NAV.findIndex((item) => item.navKey === activeKey)
  const prevItem = index > 0 ? SYSTEM_NAV[index - 1] : null
  const nextItem =
    index >= 0 && index < SYSTEM_NAV.length - 1 ? SYSTEM_NAV[index + 1] : null

  const getItemLabel = (item: (typeof SYSTEM_NAV)[number]) =>
    item.navKey ? tNav(`items.${item.navKey}`) : item.title

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-10 pb-16">
      {/* Header */}
      <header className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-4">
          <Breadcrumb>
            <BreadcrumbList className="text-xs">
              <BreadcrumbItem>
                <BreadcrumbLink render={<Link href="/docs/introduction" />}>
                  {tNav("docs")}
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink render={<Link href="/docs/system/motion" />}>
                  {tNav("groups.system")}
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{title}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          {prevItem || nextItem ? (
            <div className="hidden sm:block">
              <ButtonGroup>
                {prevItem ? (
                  <Button
                    variant="outline"
                    size="icon-sm"
                    nativeButton={false}
                    aria-label={getItemLabel(prevItem)}
                    render={<Link href={prevItem.href} />}
                  >
                    <ChevronLeftIcon />
                  </Button>
                ) : null}
                {nextItem ? (
                  <Button
                    variant="outline"
                    size="icon-sm"
                    nativeButton={false}
                    aria-label={getItemLabel(nextItem)}
                    render={<Link href={nextItem.href} />}
                  >
                    <ChevronRightIcon />
                  </Button>
                ) : null}
              </ButtonGroup>
            </div>
          ) : null}
        </div>

        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          {title}
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          {description}
        </p>
      </header>

      {children}

      <Separator />

      {/* Prev / Next System Nav */}
      <nav
        aria-label="System pagination"
        className="flex items-center justify-between gap-4"
      >
        {prevItem ? (
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href={prevItem.href} />}
          >
            <ChevronLeftIcon data-icon="inline-start" />
            {getItemLabel(prevItem)}
          </Button>
        ) : (
          <div />
        )}
        {nextItem ? (
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href={nextItem.href} />}
          >
            {getItemLabel(nextItem)}
            <ChevronRightIcon data-icon="inline-end" />
          </Button>
        ) : (
          <div />
        )}
      </nav>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* 1. Motion Core System Page                                                 */
/* -------------------------------------------------------------------------- */

const MOTION_EXPORTS: PropDoc[] = [
  {
    name: "velvetSprings",
    type: "Record<VelvetSpringName, Spring>",
    defaultValue: "gentle | velvet | snappy | micro | bouncy",
    description:
      "Five calibrated spring presets shared across all Velvet UI and AI Elements components.",
  },
  {
    name: "VelvetMotionProvider",
    type: "React.FC<VelvetMotionProviderProps>",
    defaultValue: "timeScale=1, disabled=false",
    description:
      "Context provider controlling global playback speed, reducedMotion, and static A/B mode.",
  },
  {
    name: "useVelvetSpring(name)",
    type: "(name?: VelvetSpringName) => Transition",
    defaultValue: `"gentle"`,
    description:
      "Returns a timeScale-aware spring transition that preserves consistent feel across playback speeds.",
  },
  {
    name: "useVelvetTransition(t)",
    type: "<T extends Transition>(t: T) => T",
    defaultValue: "—",
    description:
      "Scales any Motion tween or spring transition by the active VelvetMotionProvider timeScale.",
  },
  {
    name: "useLiquidInteraction(opts)",
    type: "(opts?: LiquidInteractionOptions) => ...",
    defaultValue: "pressScale=1.028, maxDrag=6",
    description:
      "Shared tactile glass interaction hook providing subtle press lift, bounded drag, and pointer-following frosted sheen.",
  },
  {
    name: "VelvetLayoutGuard",
    type: "React.FC<VelvetLayoutGuardProps>",
    defaultValue: "locked=false",
    description:
      "Isolates descendant layoutId projections inside morphing overlays until transitions settle.",
  },
]

export function MotionCorePageView({
  motionSource,
  highlightedMotionSource,
  highlightedPackageCommands,
  highlightedPackageImport,
  highlightedCliCommands,
  highlightedInstallCommands,
}: {
  motionSource: string
  highlightedMotionSource?: string
  highlightedPackageCommands?: Partial<Record<PackageManager, string>>
  highlightedPackageImport?: string
  highlightedCliCommands?: Partial<Record<PackageManager, string>>
  highlightedInstallCommands?: Partial<Record<PackageManager, string>>
}) {
  const t = useSiteTranslations("systemPages.motion")
  const tChrome = useSiteTranslations("docsChrome")

  return (
    <SystemPageFrame
      activeKey="motion"
      title={t("title")}
      description={t("description")}
    >
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          {t("presetsHeading")}
        </h2>
        <MotionLab title={t("presetsHeading")} spring="velvet">
          <SpringShowcase />
        </MotionLab>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          {tChrome("installation")}
        </h2>
        <InstallationTabs
          slug="motion"
          registryUrl="https://velvet.shishishi.cc/r/motion.json"
          dependencies={["motion"]}
          sourceCode={motionSource}
          highlightedSourceCode={highlightedMotionSource}
          highlightedPackageCommands={highlightedPackageCommands}
          packageImportCode={SYSTEM_PACKAGE_IMPORTS.motion}
          highlightedPackageImport={highlightedPackageImport}
          highlightedCliCommands={highlightedCliCommands}
          highlightedInstallCommands={highlightedInstallCommands}
          sourceFilePath="src/lib/motion.tsx"
          requiresMotionCore={false}
        />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          {tChrome("apiReference")}
        </h2>
        <PropsTable propsList={MOTION_EXPORTS} />
      </section>
    </SystemPageFrame>
  )
}

/* -------------------------------------------------------------------------- */
/* 2. Progressive Blur System Page                                            */
/* -------------------------------------------------------------------------- */

const PROGRESSIVE_BLUR_PROPS: PropDoc[] = [
  {
    name: "direction",
    type: `"top" | "bottom" | "left" | "right"`,
    defaultValue: `"top"`,
    description: "Edge where blur is strongest before fading smoothly to zero.",
  },
  {
    name: "blur",
    type: "number",
    defaultValue: "20",
    description:
      "Maximum backdrop-filter blur radius in pixels at the anchored edge.",
  },
  {
    name: "layers",
    type: "number",
    defaultValue: "6",
    description: "Number of overlapping masked blur layers (3–8).",
  },
  {
    name: "tint",
    type: "boolean",
    defaultValue: "true",
    description:
      "Adds a soft oklab background gradient tint for enhanced contrast and readability.",
  },
]

export function ProgressiveBlurPageView({
  previewCode,
  sourceCode,
  highlightedPreviewCode,
  highlightedSourceCode,
  highlightedUsageCode,
  highlightedPackageCommands,
  highlightedPackageImport,
  highlightedCliCommands,
}: {
  previewCode: string
  sourceCode: string
  highlightedPreviewCode?: string
  highlightedSourceCode?: string
  highlightedUsageCode?: string
  highlightedPackageCommands?: Partial<Record<PackageManager, string>>
  highlightedPackageImport?: string
  highlightedCliCommands?: Partial<Record<PackageManager, string>>
}) {
  const t = useSiteTranslations("systemPages.progressiveBlur")
  const tChrome = useSiteTranslations("docsChrome")

  return (
    <SystemPageFrame
      activeKey="progressiveBlur"
      title={t("title")}
      description={t("description")}
    >
      <section>
        <ComponentPreview
          title={t("previewTitle")}
          spring="micro"
          fullBleed
          code={previewCode}
          highlightedCode={highlightedPreviewCode}
          filename="progressive-blur-demo.tsx"
        >
          <ProgressiveBlurDemo />
        </ComponentPreview>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          {tChrome("installation")}
        </h2>
        <InstallationTabs
          slug="progressive-blur"
          registryUrl="https://velvet.shishishi.cc/r/progressive-blur.json"
          dependencies={[]}
          sourceCode={sourceCode}
          highlightedSourceCode={highlightedSourceCode}
          highlightedPackageCommands={highlightedPackageCommands}
          packageImportCode={SYSTEM_PACKAGE_IMPORTS["progressive-blur"]}
          highlightedPackageImport={highlightedPackageImport}
          highlightedCliCommands={highlightedCliCommands}
          sourceFilePath="src/components/ui/progressive-blur.tsx"
          requiresMotionCore={false}
        />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          {tChrome("usage")}
        </h2>
        <CodeBlock
          code={PROGRESSIVE_BLUR_USAGE_CODE}
          highlightedHtml={highlightedUsageCode}
          language="tsx"
          filename="usage.tsx"
        />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          {tChrome("apiReference")}
        </h2>
        <PropsTable propsList={PROGRESSIVE_BLUR_PROPS} />
      </section>
    </SystemPageFrame>
  )
}

/* -------------------------------------------------------------------------- */
/* 3. Dark Mode System Page                                                   */
/* -------------------------------------------------------------------------- */

const DARK_MODE_PROPS: PropDoc[] = [
  {
    name: "DarkModeProvider",
    type: "React.FC<ThemeProviderProps>",
    defaultValue: `attribute="class", defaultTheme="system"`,
    description:
      "Class-based wrapper over next-themes with OS tracking and zero-flicker transitions.",
  },
  {
    name: "useDarkMode()",
    type: "() => UseDarkModeReturn",
    defaultValue: "—",
    description:
      "Exposes mode, resolvedMode, systemMode, setDarkMode(next, { origin }), and toggleDarkMode({ origin }).",
  },
  {
    name: "ModeToggle",
    type: `{ variant?: "dropdown" | "cycle"; align?; size?; labels? }`,
    defaultValue: `variant="dropdown"`,
    description:
      "Compact icon trigger supporting dropdown selection or single-click toggle with radial View Transitions.",
  },
  {
    name: "ModeSwitcher",
    type: "{ labels?: DarkModeLabels; className?: string }",
    defaultValue: "—",
    description:
      "Three-state segmented Tabs switcher tailored for settings surfaces and preference panels.",
  },
  {
    name: "runRadialThemeTransition",
    type: "(update: () => void, options?) => void",
    defaultValue: "duration=520",
    description:
      "View Transitions API circular clip-path reveal helper with automatic reduced-motion and browser fallback.",
  },
]

export function DarkModePageView({
  darkModeSource,
  transitionSource,
  highlightedPackageCommands,
  highlightedPackageImport,
  highlightedCliCommands,
  highlightedInstallCommands,
  highlightedCssSnippet,
  highlightedLayoutSnippet,
  highlightedUsageSnippet,
  highlightedDarkModeSource,
  highlightedTransitionSource,
}: {
  darkModeSource: string
  transitionSource: string
  highlightedPackageCommands?: Partial<Record<PackageManager, string>>
  highlightedPackageImport?: string
  highlightedCliCommands?: Partial<Record<PackageManager, string>>
  highlightedInstallCommands?: Partial<Record<PackageManager, string>>
  highlightedCssSnippet?: string
  highlightedLayoutSnippet?: string
  highlightedUsageSnippet?: string
  highlightedDarkModeSource?: string
  highlightedTransitionSource?: string
}) {
  const t = useSiteTranslations("systemPages.darkMode")
  const tAppearance = useSiteTranslations("appearance")
  const tChrome = useSiteTranslations("docsChrome")
  const { mode, resolvedMode } = useDarkMode()

  const labels = React.useMemo(
    () => ({
      light: tAppearance("light"),
      dark: tAppearance("dark"),
      system: tAppearance("system"),
      ariaLabel: tAppearance("ariaLabel"),
      tooltipPrefix: tAppearance("label"),
    }),
    [tAppearance]
  )

  const modeLabel =
    mode === "dark"
      ? tAppearance("dark")
      : mode === "light"
        ? tAppearance("light")
        : tAppearance("system")
  const resolvedLabel =
    resolvedMode === "dark" ? tAppearance("dark") : tAppearance("light")

  return (
    <SystemPageFrame
      activeKey="darkMode"
      title={t("title")}
      description={t("description")}
    >
      {/* Interactive Radial Preview */}
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          {t("liveHeading")}
        </h2>

        <Card className="rounded-3xl bg-card/70 shadow-none">
          <CardContent className="flex flex-col gap-6 pt-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto]">
              <div className="flex flex-col items-center justify-between gap-3 rounded-[11px] border border-border/70 bg-background/60 p-5">
                <span className="text-xs font-medium whitespace-nowrap text-muted-foreground">
                  {t("dropdownLabel")}
                </span>
                <ModeToggle variant="dropdown" labels={labels} />
              </div>

              <div className="flex flex-col items-center justify-between gap-3 rounded-[11px] border border-border/70 bg-background/60 p-5">
                <span className="text-xs font-medium whitespace-nowrap text-muted-foreground">
                  {t("cycleLabel")}
                </span>
                <ModeToggle variant="cycle" labels={labels} />
              </div>

              <div className="flex flex-col items-center justify-between gap-3 rounded-[11px] border border-border/70 bg-background/60 p-5 sm:col-span-2 lg:col-span-1">
                <span className="text-xs font-medium whitespace-nowrap text-muted-foreground">
                  {t("switcherLabel")}
                </span>
                <ModeSwitcher labels={labels} />
              </div>
            </div>

            <div className="border-t border-border/60 pt-4 text-xs text-muted-foreground">
              {t("activeStatus", { mode: modeLabel, resolved: resolvedLabel })}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Quick Integration Steps */}
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          {t("quickStartHeading")}
        </h2>
        <div className="flex flex-col gap-7 border-l border-border pl-6">
          <div className="relative flex flex-col gap-3">
            <span className="absolute -left-[35px] flex size-6 items-center justify-center rounded-full border border-border bg-background font-mono text-xs font-medium">
              1
            </span>
            <h3 className="text-sm font-semibold text-foreground">
              {t("step1Title")}
            </h3>
            <CliCommand
              mode="velvet-add"
              target="https://velvet.shishishi.cc/r/dark-mode.json"
              highlightedCommands={highlightedCliCommands}
            />
          </div>

          <div className="relative flex flex-col gap-3">
            <span className="absolute -left-[35px] flex size-6 items-center justify-center rounded-full border border-border bg-background font-mono text-xs font-medium">
              2
            </span>
            <h3 className="text-sm font-semibold text-foreground">
              {t("step2Title")}
            </h3>
            <CodeBlock
              code={DARK_MODE_CSS_SNIPPET}
              highlightedHtml={highlightedCssSnippet}
              language="css"
              filename="src/app/globals.css"
            />
          </div>

          <div className="relative flex flex-col gap-3">
            <span className="absolute -left-[35px] flex size-6 items-center justify-center rounded-full border border-border bg-background font-mono text-xs font-medium">
              3
            </span>
            <h3 className="text-sm font-semibold text-foreground">
              {t("step3Title")}
            </h3>
            <CodeBlock
              code={DARK_MODE_LAYOUT_SNIPPET}
              highlightedHtml={highlightedLayoutSnippet}
              language="tsx"
              filename="src/app/layout.tsx"
            />
          </div>

          <div className="relative flex flex-col gap-3">
            <span className="absolute -left-[35px] flex size-6 items-center justify-center rounded-full border border-border bg-background font-mono text-xs font-medium">
              4
            </span>
            <h3 className="text-sm font-semibold text-foreground">
              {t("step4Title")}
            </h3>
            <CodeBlock
              code={DARK_MODE_USAGE_SNIPPET}
              highlightedHtml={highlightedUsageSnippet}
              language="tsx"
              filename="navbar.tsx"
            />
          </div>
        </div>
      </section>

      {/* Manual Source & Registry */}
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          {tChrome("installation")}
        </h2>
        <InstallationTabs
          slug="dark-mode"
          registryUrl="https://velvet.shishishi.cc/r/dark-mode.json"
          dependencies={["next-themes", "lucide-react", "motion"]}
          sourceCode={darkModeSource}
          highlightedSourceCode={highlightedDarkModeSource}
          highlightedPackageCommands={highlightedPackageCommands}
          packageImportCode={SYSTEM_PACKAGE_IMPORTS["dark-mode"]}
          highlightedPackageImport={highlightedPackageImport}
          highlightedCliCommands={highlightedCliCommands}
          highlightedInstallCommands={highlightedInstallCommands}
          sourceFilePath="src/components/ui/dark-mode.tsx"
        />
        <CodeBlock
          code={transitionSource}
          highlightedHtml={highlightedTransitionSource}
          language="ts"
          filename="src/lib/theme-transition.ts"
          showLineNumbers
          collapsible
        />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          {tChrome("apiReference")}
        </h2>
        <PropsTable propsList={DARK_MODE_PROPS} />
      </section>
    </SystemPageFrame>
  )
}

/* -------------------------------------------------------------------------- */
/* 4. Color Mode System Page                                                  */
/* -------------------------------------------------------------------------- */

const COLOR_MODE_PROPS: PropDoc[] = [
  {
    name: "ColorModeProvider",
    type: "{ defaultColorMode?: ColorModeId; storageKey?: string }",
    defaultValue: `defaultColorMode="neutral"`,
    description:
      "Manages runtime accent tokens via [data-accent], localStorage persistence, and cross-tab sync.",
  },
  {
    name: "useColorMode()",
    type: "() => ColorModeContextValue",
    defaultValue: "—",
    description:
      "Returns active colorMode, preset metadata, all 8 presets, and setColorMode(id, { origin }) with radial reveal.",
  },
  {
    name: "ColorModePicker",
    type: `{ variant?: "icon" | "compact"; align?; labels? }`,
    defaultValue: `variant="icon"`,
    description:
      "Navbar dropdown color picker expanding a radial color wave from the clicked palette option.",
  },
  {
    name: "ColorModeSwatches",
    type: "{ showLabels?: boolean; labels?: ColorModePickerLabels }",
    defaultValue: "showLabels=true",
    description:
      "Inline accessible radiogroup swatch bar with radial View Transition feedback.",
  },
  {
    name: "generateColorModeCss(id)",
    type: "(id: ColorModeId) => string",
    defaultValue: "—",
    description:
      "Generates ready-to-paste :root and .dark OKLCH CSS variables for zero-JS static theming.",
  },
  {
    name: "COLOR_MODE_INIT_SCRIPT",
    type: "string",
    defaultValue: "—",
    description:
      "Inline anti-FOUC script placed in <head> so the persisted accent applies before first paint.",
  },
]

export function ColorModePageView({
  colorModeLibSource,
  colorModePickerSource,
  highlightedPackageCommands,
  highlightedPackageImport,
  highlightedCliCommands,
  highlightedInstallCommands,
  highlightedPickerSource,
  highlightedAntiFoucSnippet,
  highlightedLibSource,
}: {
  colorModeLibSource: string
  colorModePickerSource: string
  highlightedPackageCommands?: Partial<Record<PackageManager, string>>
  highlightedPackageImport?: string
  highlightedCliCommands?: Partial<Record<PackageManager, string>>
  highlightedInstallCommands?: Partial<Record<PackageManager, string>>
  highlightedPickerSource?: string
  highlightedAntiFoucSnippet?: string
  highlightedLibSource?: string
}) {
  const t = useSiteTranslations("systemPages.colorMode")
  const tColor = useSiteTranslations("colorMode")
  const tChrome = useSiteTranslations("docsChrome")
  const { colorMode, preset } = useColorMode()
  const [autoScale, setAutoScale] = React.useState(true)
  const [capacity, setCapacity] = React.useState<number[]>([72])

  const pickerLabels = React.useMemo(
    () => ({
      ariaLabel: tColor("ariaLabel"),
      tooltipPrefix: tColor("label"),
      presets: {
        neutral: tColor("presets.neutral"),
        blue: tColor("presets.blue"),
        violet: tColor("presets.violet"),
        emerald: tColor("presets.emerald"),
        amber: tColor("presets.amber"),
        rose: tColor("presets.rose"),
        orange: tColor("presets.orange"),
        cyan: tColor("presets.cyan"),
      } as Record<ColorModeId, string>,
    }),
    [tColor]
  )

  const cssExport = React.useMemo(
    () => generateColorModeCss(colorMode),
    [colorMode]
  )

  return (
    <SystemPageFrame
      activeKey="colorMode"
      title={t("title")}
      description={t("description")}
    >
      {/* Color Presets */}
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          {t("customizerHeading")}
        </h2>

        <Card className="rounded-3xl bg-card/70 shadow-none">
          <CardHeader className="flex flex-col gap-3 border-b border-border/60 pb-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <ColorModeSwatches labels={pickerLabels} />
            <div className="shrink-0">
              <ColorModePicker variant="compact" labels={pickerLabels} />
            </div>
          </CardHeader>

          <CardContent className="grid grid-cols-1 gap-6 pt-6 md:grid-cols-5">
            {/* Live SaaS preview adopting active accent */}
            <div className="flex flex-col gap-4 rounded-[11px] border border-border/70 bg-background/70 p-5 md:col-span-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">
                    {t("previewCardTitle")}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {t("previewCardSubtitle")}
                  </p>
                </div>
                <Badge>{t("previewActiveBadge")}</Badge>
              </div>

              <div className="flex items-center justify-between rounded-[9px] border border-border/60 bg-muted/30 px-3.5 py-2.5">
                <span className="text-xs font-medium text-foreground">
                  {t("previewAutoScale")}
                </span>
                <Switch
                  checked={autoScale}
                  onCheckedChange={setAutoScale}
                  aria-label={t("previewAutoScale")}
                />
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    {t("previewCapacity")}
                  </span>
                  <span className="font-mono font-medium text-foreground">
                    {capacity[0]}%
                  </span>
                </div>
                <Slider
                  value={capacity}
                  onValueChange={(val) =>
                    setCapacity(Array.isArray(val) ? [...val] : [val])
                  }
                  min={10}
                  max={100}
                />
                <Progress value={capacity[0]} className="mt-1" />
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Button size="sm">
                  <RocketIcon data-icon="inline-start" />
                  {t("previewDeployBtn")}
                </Button>
                <Button size="sm" variant="outline">
                  {t("previewScheduleBtn")}
                </Button>
              </div>
            </div>

            {/* Semantic Token Palette Readout */}
            <div className="flex flex-col justify-between gap-4 rounded-[11px] border border-border/70 bg-background/70 p-5 md:col-span-2">
              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold text-foreground">
                  {pickerLabels.presets[preset.id]} · OKLCH Tokens
                </span>
                <div className="grid grid-cols-5 gap-2 pt-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <div key={n} className="flex flex-col items-center gap-1.5">
                      <span
                        className="h-9 w-full rounded-[9px] border border-border/60"
                        style={{ backgroundColor: `var(--chart-${n})` }}
                      />
                      <span className="font-mono text-[10px] text-muted-foreground">
                        c{n}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2 text-xs">
                <div className="flex items-center justify-between rounded-[9px] border border-border/60 px-3 py-2">
                  <span className="font-mono text-[11px] text-muted-foreground">
                    --primary
                  </span>
                  <ColorSwatchGlyph
                    id={colorMode}
                    color="var(--primary)"
                    className="size-4.5"
                  />
                </div>
                <div className="flex items-center justify-between rounded-[9px] border border-border/60 px-3 py-2">
                  <span className="font-mono text-[11px] text-muted-foreground">
                    --ring
                  </span>
                  <ColorSwatchGlyph
                    id={colorMode}
                    color="var(--ring)"
                    className="size-4.5"
                  />
                </div>
                <div className="flex items-center justify-between rounded-[9px] border border-border/60 px-3 py-2">
                  <span className="font-mono text-[11px] text-muted-foreground">
                    --sidebar-primary
                  </span>
                  <ColorSwatchGlyph
                    id={colorMode}
                    color="var(--sidebar-primary)"
                    className="size-4.5"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Static CSS Variables Export */}
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          {t("exportHeading")}
        </h2>
        <CodeBlock
          code={cssExport}
          language="css"
          filename={`globals.css (${colorMode})`}
        />
      </section>

      {/* Runtime Integration */}
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          {t("runtimeHeading")}
        </h2>
        <InstallationTabs
          slug="color-mode-picker"
          registryUrl="https://velvet.shishishi.cc/r/color-mode-picker.json"
          dependencies={["lucide-react", "motion"]}
          sourceCode={colorModePickerSource}
          highlightedSourceCode={highlightedPickerSource}
          highlightedPackageCommands={highlightedPackageCommands}
          packageImportCode={SYSTEM_PACKAGE_IMPORTS["color-mode-picker"]}
          highlightedPackageImport={highlightedPackageImport}
          highlightedCliCommands={highlightedCliCommands}
          highlightedInstallCommands={highlightedInstallCommands}
          sourceFilePath="src/components/ui/color-mode-picker.tsx"
        />
        <CodeBlock
          code={COLOR_MODE_ANTI_FOUC_SNIPPET}
          highlightedHtml={highlightedAntiFoucSnippet}
          language="tsx"
          filename="anti-fouc-head.tsx"
        />
        <CodeBlock
          code={colorModeLibSource}
          highlightedHtml={highlightedLibSource}
          language="tsx"
          filename="src/lib/color-mode.tsx"
          showLineNumbers
          collapsible
        />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          {tChrome("apiReference")}
        </h2>
        <PropsTable propsList={COLOR_MODE_PROPS} />
      </section>
    </SystemPageFrame>
  )
}

/* -------------------------------------------------------------------------- */
/* 5. Localization System Page (with Isolated 4-Language + RTL Sandbox)       */
/* -------------------------------------------------------------------------- */

const SANDBOX_CATALOG = defineCatalog({
  sourceLocale: "en",
  locales: [
    {
      code: "en",
      name: "English",
      englishName: "English",
      shortLabel: "EN",
      dir: "ltr",
    },
    {
      code: "zh-Hans",
      name: "简体中文",
      englishName: "Chinese",
      shortLabel: "中",
      dir: "ltr",
    },
    {
      code: "ja",
      name: "日本語",
      englishName: "Japanese",
      shortLabel: "JA",
      dir: "ltr",
    },
    {
      code: "ar",
      name: "العربية",
      englishName: "Arabic (RTL)",
      shortLabel: "AR",
      dir: "rtl",
    },
  ] as const,
  messages: {
    en: defineMessages({
      cardTitle: "Acme Cloud Deployment Queue",
      cardSubtitle: "Multi-region edge rollouts with instant verification.",
      statusBadge: "Production",
      deployments: {
        comment: "Pluralized queue summary driven by Intl.PluralRules",
        plural: {
          "=0": "No services queued for deployment.",
          one: "{count, number} service queued across edge regions.",
          other: "{count, number} services queued across edge regions.",
        },
      },
      richBanner:
        "Press {shortcut} to open quick actions or inspect <docs>release policy</docs> before promoting to {region}.",
      regions: {
        tokyo: "Tokyo",
        frankfurt: "Frankfurt",
        virginia: "Virginia",
      },
      regionName: "Global Edge",
    }),
    "zh-Hans": defineMessages({
      cardTitle: "Acme Cloud 发布队列",
      cardSubtitle: "多区域边缘节点滚动发布与即时健康校验。",
      statusBadge: "生产环境",
      deployments: {
        plural: {
          "=0": "当前没有等待发布的服务。",
          other: "共有 {count, number} 个服务正在边缘区域排队发布。",
        },
      },
      richBanner:
        "在推送至 {region} 前，可按下 {shortcut} 呼出快捷指令，或查阅 <docs>发布合规策略</docs>。",
      regions: {
        tokyo: "东京",
        frankfurt: "法兰克福",
        virginia: "弗吉尼亚",
      },
      regionName: "全球边缘网络",
    }),
    ja: defineMessages({
      cardTitle: "Acme Cloud デプロイキュー",
      cardSubtitle: "マルチリージョンでのエッジ展開と即時検証。",
      statusBadge: "本番環境",
      deployments: {
        plural: {
          "=0": "デプロイ待機中のサービスはありません。",
          other: "{count, number} 件のサービスがエッジ展開待ちです。",
        },
      },
      richBanner:
        "{region} へ昇格する前に {shortcut} でクイック操作を開くか、<docs>リリースポリシー</docs> を確認してください。",
      regions: {
        tokyo: "東京",
        frankfurt: "フランクフルト",
        virginia: "バージニア",
      },
      regionName: "グローバルエッジ",
    }),
    ar: defineMessages({
      cardTitle: "قائمة انتظار النشر — Acme Cloud",
      cardSubtitle: "نشر متعدد المناطق على الحافة مع تحقق فوري من الجاهزية.",
      statusBadge: "بيئة الإنتاج",
      deployments: {
        plural: {
          "=0": "لا توجد خدمات في قائمة انتظار النشر حالياً.",
          one: "خدمة واحدة ({count, number}) في انتظار النشر عبر مناطق الحافة.",
          two: "خدمتان ({count, number}) في انتظار النشر عبر مناطق الحافة.",
          few: "{count, number} خدمات في انتظار النشر عبر مناطق الحافة.",
          many: "{count, number} خدمة في انتظار النشر عبر مناطق الحافة.",
          other: "{count, number} خدمة في انتظار النشر عبر مناطق الحافة.",
        },
      },
      richBanner:
        "اضغط {shortcut} لفتح الأوامر السريعة أو راجع <docs>سياسة الإطلاق</docs> قبل الترقية إلى {region}.",
      regions: {
        tokyo: "طوكيو",
        frankfurt: "فرانكفورت",
        virginia: "فرجينيا",
      },
      regionName: "الشبكة العالمية",
    }),
  },
})

const SAMPLE_RELEASE_DATE = new Date("2026-10-18T14:30:00Z")
const SAMPLE_RELATIVE_BASE = new Date("2026-10-20T14:30:00Z")

interface LocalizationSandboxLabels {
  sandboxLocaleLabel: string
  directionBadge: (dir: string) => string
  pluralSectionTitle: string
  pluralSliderLabel: string
  richSectionTitle: string
  formatSectionTitle: string
  formatColType: string
  formatColCall: string
  formatColOutput: string
  formatLabels: {
    number: string
    currency: string
    compact: string
    percent: string
    date: string
    relative: string
    list: string
    bytes: string
  }
}

function LocalizationSandboxContent({
  labels,
}: {
  labels: LocalizationSandboxLabels
}) {
  const { dir } = useLocale()
  const t = useTranslations()
  const format = useFormatter()
  const [count, setCount] = React.useState<number[]>([2])

  const pluralRule = React.useMemo(() => {
    try {
      return new Intl.PluralRules(format.locale).select(count[0])
    } catch {
      return "other"
    }
  }, [count, format.locale])

  const formatRows = React.useMemo(
    () => [
      {
        label: labels.formatLabels.number,
        api: "format.number(1284920.45)",
        output: format.number(1284920.45),
      },
      {
        label: labels.formatLabels.currency,
        api: `format.currency(4920.5, "USD")`,
        output: format.currency(4920.5, "USD"),
      },
      {
        label: labels.formatLabels.compact,
        api: "format.compact(2480000)",
        output: format.compact(2480000),
      },
      {
        label: labels.formatLabels.percent,
        api: "format.percent(0.9998, { maximumFractionDigits: 2 })",
        output: format.percent(0.9998, { maximumFractionDigits: 2 }),
      },
      {
        label: labels.formatLabels.date,
        api: `format.date(date, "long")`,
        output: format.date(SAMPLE_RELEASE_DATE, "long"),
      },
      {
        label: labels.formatLabels.relative,
        api: "format.relativeDate(release, now)",
        output: format.relativeDate(SAMPLE_RELEASE_DATE, SAMPLE_RELATIVE_BASE),
      },
      {
        label: labels.formatLabels.list,
        api: "format.list([tokyo, frankfurt, virginia])",
        output: format.list([
          t("regions.tokyo"),
          t("regions.frankfurt"),
          t("regions.virginia"),
        ]),
      },
      {
        label: labels.formatLabels.bytes,
        api: "format.bytes(184549376)",
        output: format.bytes(184549376),
      },
    ],
    [format, t, labels.formatLabels]
  )

  return (
    <Card className="rounded-3xl bg-card/70 shadow-none">
      <CardHeader className="flex flex-col gap-3 border-b border-border/60 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-medium text-muted-foreground">
            {labels.sandboxLocaleLabel}
          </span>
          <LocaleSwitcher variant="full" showTooltip={false} />
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" disableMotion className="font-mono text-[11px]">
            {labels.directionBadge(dir.toUpperCase())}
          </Badge>
          <Badge variant="secondary" disableMotion className="font-mono text-[11px]">
            {format.locale}
          </Badge>
        </div>
      </CardHeader>

      {/* Isolated dir container so Arabic flips alignment cleanly inside the demo */}
      <CardContent dir={dir} className="flex flex-col gap-6 pt-6">
        {/* Top banner */}
        <div className="flex flex-wrap items-start justify-between gap-3 rounded-[11px] border border-border/70 bg-background/70 p-4">
          <div className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-[7px] bg-primary/10 text-primary">
              <ServerIcon className="size-4" />
            </span>
            <div className="flex flex-col gap-0.5">
              <CardTitle className="text-sm">{t("cardTitle")}</CardTitle>
              <CardDescription className="text-xs">
                {t("cardSubtitle")}
              </CardDescription>
            </div>
          </div>
          <Badge>{t("statusBadge")}</Badge>
        </div>

        {/* Pluralization live slider */}
        <div className="flex flex-col gap-3 rounded-[11px] border border-border/70 bg-background/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-foreground">
              {labels.pluralSectionTitle}
            </span>
            <Badge variant="outline" disableMotion className="font-mono text-[10.5px]">
              PluralRules: {count[0] === 0 ? "=0" : pluralRule}
            </Badge>
          </div>

          <p className="text-sm font-medium text-foreground">
            {t("deployments", { count: count[0] })}
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="shrink-0 text-xs whitespace-nowrap text-muted-foreground">
              {labels.pluralSliderLabel} ({count[0]})
            </span>
            <div className="min-w-44 flex-1">
              <Slider
                value={count}
                onValueChange={(val) =>
                  setCount(Array.isArray(val) ? [...val] : [val])
                }
                min={0}
                max={24}
              />
            </div>
          </div>
        </div>

        {/* Rich Component Slot Interpolation */}
        <div className="flex flex-col gap-2 rounded-[11px] border border-border/70 bg-background/70 p-4">
          <span className="text-xs font-semibold text-foreground">
            {labels.richSectionTitle}
          </span>
          <p className="text-sm leading-relaxed text-muted-foreground">
            <LocalizedText
              id="richBanner"
              values={{
                region: (
                  <span className="font-medium text-foreground">
                    {t("regionName")}
                  </span>
                ),
                shortcut: (
                  <KbdGroup className="mx-0.5 inline-flex align-middle">
                    <Kbd className="h-5 min-w-5 px-1 text-[10.5px]">⌘</Kbd>
                    <Kbd className="h-5 min-w-5 px-1 text-[10.5px]">K</Kbd>
                  </KbdGroup>
                ),
                docs: (chunks) => (
                  <span className="font-medium text-primary underline underline-offset-4">
                    {chunks}
                  </span>
                ),
              }}
            />
          </p>
        </div>

        {/* FormatStyle Intl Table */}
        <div className="flex flex-col gap-2.5">
          <span className="text-xs font-semibold text-foreground">
            {labels.formatSectionTitle}
          </span>
          <div className="overflow-hidden rounded-[11px] border border-border/70 bg-background/70 [&_[data-slot=table-container]]:rounded-[inherit] [&_[data-slot=table-container]]:border-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs">
                    {labels.formatColType}
                  </TableHead>
                  <TableHead className="hidden text-xs sm:table-cell">
                    {labels.formatColCall}
                  </TableHead>
                  <TableHead className="text-xs">
                    {labels.formatColOutput}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {formatRows.map((row) => (
                  <TableRow key={row.api}>
                    <TableCell className="text-xs font-medium">
                      {row.label}
                    </TableCell>
                    <TableCell className="hidden font-mono text-[11px] text-muted-foreground sm:table-cell">
                      {row.api}
                    </TableCell>
                    <TableCell className="text-xs font-medium text-foreground">
                      {row.output}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

const LOCALIZATION_PROPS: PropDoc[] = [
  {
    name: "defineCatalog / defineMessages",
    type: "(config) => LocalizationCatalogConfig",
    defaultValue: "—",
    description:
      "Declarative String Catalog definition supporting nested namespaces, natural-language keys, translator comments, plural rules, and select variations.",
  },
  {
    name: "createTypedI18n(catalog)",
    type: "(catalog) => TypedI18nToolkit",
    defaultValue: "—",
    description:
      "Creates compile-time typed I18nProvider, useTranslations(namespace?), useLocale, useFormatter, LocalizedText, and createServerTranslator.",
  },
  {
    name: "I18nProvider",
    type: "{ catalog; initialLocale?; persist?; detectBrowserLocale?; syncDocumentAttributes? }",
    defaultValue: "persist=true, syncDocumentAttributes=true",
    description:
      "Handles bundled & lazy-loaded catalogs, Cookie + localStorage persistence, cross-tab sync, and automatic <html lang dir> updates.",
  },
  {
    name: "useFormatter()",
    type: "() => VelvetFormatter",
    defaultValue: "—",
    description:
      "Cached Intl formatter suite: number, currency, percent, compact, date, time, relativeTime, relativeDate, list, and bytes.",
  },
  {
    name: "LocalizedText",
    type: "{ id; namespace?; values?; as? }",
    defaultValue: `as="span"`,
    description:
      "Renders rich localized text with {slot} ReactNode injection and <tag>...</tag> inline component wrappers.",
  },
  {
    name: "LocaleSwitcher",
    type: `{ variant?: "icon" | "compact" | "full"; align?; showTooltip? }`,
    defaultValue: `variant="compact"`,
    description:
      "Frosted dropdown language selector showing each locale's native endonym and reference subtitle.",
  },
]

export function LocalizationPageView({
  i18nSource,
  switcherSource,
  highlightedPackageCommands,
  highlightedPackageImport,
  highlightedCliCommands,
  highlightedCatalogSnippet,
  highlightedMountSnippet,
  highlightedSsrSnippet,
  highlightedI18nSource,
  highlightedSwitcherSource,
}: {
  i18nSource: string
  switcherSource: string
  highlightedPackageCommands?: Partial<Record<PackageManager, string>>
  highlightedPackageImport?: string
  highlightedCliCommands?: Partial<Record<PackageManager, string>>
  highlightedCatalogSnippet?: string
  highlightedMountSnippet?: string
  highlightedSsrSnippet?: string
  highlightedI18nSource?: string
  highlightedSwitcherSource?: string
}) {
  const t = useSiteTranslations("systemPages.localization")
  const tChrome = useSiteTranslations("docsChrome")

  const sandboxLabels = React.useMemo<LocalizationSandboxLabels>(
    () => ({
      sandboxLocaleLabel: t("sandboxLocaleLabel"),
      directionBadge: (dir) => t("directionBadge", { dir }),
      pluralSectionTitle: t("pluralSectionTitle"),
      pluralSliderLabel: t("pluralSliderLabel"),
      richSectionTitle: t("richSectionTitle"),
      formatSectionTitle: t("formatSectionTitle"),
      formatColType: t("formatColType"),
      formatColCall: t("formatColCall"),
      formatColOutput: t("formatColOutput"),
      formatLabels: {
        number: t("formatLabels.number"),
        currency: t("formatLabels.currency"),
        compact: t("formatLabels.compact"),
        percent: t("formatLabels.percent"),
        date: t("formatLabels.date"),
        relative: t("formatLabels.relative"),
        list: t("formatLabels.list"),
        bytes: t("formatLabels.bytes"),
      },
    }),
    [t]
  )

  return (
    <SystemPageFrame
      activeKey="localization"
      title={t("title")}
      description={t("description")}
    >
      {/* Interactive Isolated 4-Language + RTL Preview */}
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          {t("demoHeading")}
        </h2>

        <I18nProvider
          catalog={SANDBOX_CATALOG}
          initialLocale="en"
          persist={false}
          detectBrowserLocale={false}
          syncDocumentAttributes={false}
        >
          <LocalizationSandboxContent labels={sandboxLabels} />
        </I18nProvider>
      </section>

      {/* Quick Start */}
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          {t("architectureHeading")}
        </h2>
        <div className="flex flex-col gap-7 border-l border-border pl-6">
          <div className="relative flex flex-col gap-3">
            <span className="absolute -left-[35px] flex size-6 items-center justify-center rounded-full border border-border bg-background font-mono text-xs font-medium">
              1
            </span>
            <h3 className="text-sm font-semibold text-foreground">
              {t("step1Title")}
            </h3>
            <CodeBlock
              code={LOCALIZATION_CATALOG_SNIPPET}
              highlightedHtml={highlightedCatalogSnippet}
              language="tsx"
              filename="src/data/app-i18n.ts"
            />
          </div>

          <div className="relative flex flex-col gap-3">
            <span className="absolute -left-[35px] flex size-6 items-center justify-center rounded-full border border-border bg-background font-mono text-xs font-medium">
              2
            </span>
            <h3 className="text-sm font-semibold text-foreground">
              {t("step2Title")}
            </h3>
            <CodeBlock
              code={LOCALIZATION_MOUNT_SNIPPET}
              highlightedHtml={highlightedMountSnippet}
              language="tsx"
              filename="usage.tsx"
            />
          </div>

          <div className="relative flex flex-col gap-3">
            <span className="absolute -left-[35px] flex size-6 items-center justify-center rounded-full border border-border bg-background font-mono text-xs font-medium">
              3
            </span>
            <h3 className="text-sm font-semibold text-foreground">
              {t("step3Title")}
            </h3>
            <CodeBlock
              code={LOCALIZATION_SSR_SNIPPET}
              highlightedHtml={highlightedSsrSnippet}
              language="tsx"
              filename="src/lib/request-locale.ts"
            />
          </div>
        </div>
      </section>

      {/* Registry & Full Source */}
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          {tChrome("installation")}
        </h2>
        <InstallationTabs
          slug="i18n"
          registryUrl="https://velvet.shishishi.cc/r/i18n.json"
          dependencies={[]}
          sourceCode={i18nSource}
          highlightedSourceCode={highlightedI18nSource}
          highlightedPackageCommands={highlightedPackageCommands}
          packageImportCode={SYSTEM_PACKAGE_IMPORTS.i18n}
          highlightedPackageImport={highlightedPackageImport}
          highlightedCliCommands={highlightedCliCommands}
          sourceFilePath="src/lib/i18n.tsx"
          requiresMotionCore={false}
        />
        <CodeBlock
          code={switcherSource}
          highlightedHtml={highlightedSwitcherSource}
          language="tsx"
          filename="src/components/ui/locale-switcher.tsx"
          showLineNumbers
          collapsible
        />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          {tChrome("apiReference")}
        </h2>
        <PropsTable propsList={LOCALIZATION_PROPS} />
      </section>
    </SystemPageFrame>
  )
}

/* -------------------------------------------------------------------------- */
/* 6. Velvet CLI System Page                                                  */
/* -------------------------------------------------------------------------- */

type CliScenarioId = "init" | "add" | "search" | "info"

interface CliScenario {
  id: CliScenarioId
  label: string
  command: string
  lines: string[]
}

const CLI_SCENARIOS: CliScenario[] = [
  {
    id: "init",
    label: "init",
    command: "pnpm dlx velvet-cli@latest init button dialog",
    lines: [
      "$ pnpm dlx velvet-cli@latest init button dialog",
      "◆ Velvet UI  v{version}  ·  init",
      "✓ Project checked",
      "✓ Framework detected",
      "✓ Tailwind CSS verified",
      "✓ Import aliases verified",
      "✓ Saved components.json",
      "✓ Velvet registry checked",
      "✓ Components resolved",
      "✓ Packages installed",
      "◆ Created 3 files:",
      "  - src/lib/motion.tsx",
      "  - src/components/ui/button.tsx",
      "  - src/components/ui/dialog.tsx",
      "✓ Velvet UI is ready.",
      "  Add components with velvet-cli add.",
    ],
  },
  {
    id: "add",
    label: "add",
    command: "pnpm dlx velvet-cli@latest add stack-trace code-block --dry-run",
    lines: [
      "$ pnpm dlx velvet-cli@latest add stack-trace code-block --dry-run",
      "◆ Velvet UI  v{version}  ·  add",
      "┌ velvet-cli add stack-trace code-block  ·  preview",
      "│ Dependencies: shiki, lucide-react, motion",
      "│ Files to create:",
      "│   src/lib/highlight-code.ts",
      "│   src/components/ui/code-block.tsx",
      "│   src/components/ui/stack-trace.tsx",
      "│ Use velvet-cli add stack-trace code-block --diff to compare files.",
      "│ Use velvet-cli add stack-trace code-block --view to inspect source.",
      "└ Preview only. No files written.",
    ],
  },
  {
    id: "search",
    label: "search / view",
    command: "pnpm dlx velvet-cli@latest search code block",
    lines: [
      "$ pnpm dlx velvet-cli@latest search code block",
      "◆ Velvet UI  v{version}  ·  search",
      "code-block             Shiki dual-theme syntax highlighter with copy and collapse.",
      "stack-trace            Structured error stack trace with collapsible frames.",
      "",
      "$ pnpm dlx velvet-cli@latest view button",
      "◆ Velvet UI  v{version}  ·  view",
      "button · registry:ui",
      "Animated Base UI button with subtle tactile press lift, bounded drag, and pointer-following sheen.",
      "npm: @base-ui/react, class-variance-authority, motion",
      "Velvet: motion",
      "  src/components/ui/button.tsx",
    ],
  },
  {
    id: "info",
    label: "info",
    command: "pnpm dlx velvet-cli@latest info",
    lines: [
      "$ pnpm dlx velvet-cli@latest info",
      "◆ Velvet UI  v{version}  ·  info",
      "Project: acme-web",
      "Directory: /workspace/acme-web",
      "Registry: https://velvet.shishishi.cc/r",
      "Style: base-luma",
      "CSS: src/app/globals.css",
      "  components → @/components",
      "  ui → @/components/ui",
      "  lib → @/lib",
      "  hooks → @/hooks",
      "react: ^19.3.1",
      "tailwindcss: ^4.3.5",
      "@base-ui/react: ^1.9.0",
      "motion: ^15.0.2",
    ],
  },
]

const CLI_COMMAND_ROWS: Array<{
  command: string
  actionEn: string
  actionZh: string
  flags: string
}> = [
  {
    command: "velvet-cli",
    actionEn: "Launch interactive action picker (add, list, info, init, restore).",
    actionZh: "打开交互式主菜单（添加组件、浏览列表、诊断项目、初始化、恢复备份）。",
    flags: "--help, --version",
  },
  {
    command: "velvet-cli init [components...] / create",
    actionEn: "Initialize Base UI with the Velvet preset and optionally install components.",
    actionZh: "初始化 Base UI + Velvet 预设，并可在同一步直接安装首批组件。",
    flags: "--preset, --defaults, --template, --name, --monorepo, --rtl, -c",
  },
  {
    command: "velvet-cli add [components...]",
    actionEn: "Install or update components by name, or select them interactively.",
    actionZh: "按名称安装或更新组件，不带参数时进入交互式搜索多选。",
    flags: "--all, --monorepo, --dry-run, --view, --diff, --overwrite, -y, -c",
  },
  {
    command: "velvet-cli restore [components...]",
    actionEn: "Restore components or manage backups. The five most recent batches are kept automatically.",
    actionZh: "恢复指定组件或整批文件。默认保留最近 5 次备份，可用 --clean 手动清理。",
    flags: "--list, --from <id>, --all, --clean, --dry-run, --diff, -y, -c",
  },
  {
    command: "velvet-cli list [query...] / search",
    actionEn: "Browse or multi-word search the live Velvet registry.",
    actionZh: "浏览或按多关键词检索 Velvet 实时组件库。",
    flags: "--type ui|hook|lib, --json",
  },
  {
    command: "velvet-cli view <components...>",
    actionEn: "Inspect registry files, npm packages, and Velvet dependencies without a project.",
    actionZh: "无需项目环境即可查看组件元数据、依赖关系及完整源码。",
    flags: "--source, --json",
  },
  {
    command: "velvet-cli info",
    actionEn: "Check local dependencies, aliases, stylesheet, and components.json offline.",
    actionZh: "离线检查本地依赖版本、路径别名、样式表与 components.json 配置。",
    flags: "--json, -c",
  },
]

function CliLiveShowcase({
  cliVersion,
  replayLabel,
  runningLabel,
}: {
  cliVersion: string
  replayLabel: string
  runningLabel: string
}) {
  const { disabled: motionDisabled, timeScale } = useVelvetMotion()
  const [scenarioId, setScenarioId] = React.useState<CliScenarioId>("init")
  const [visibleCount, setVisibleCount] = React.useState<number>(
    CLI_SCENARIOS[0].lines.length
  )
  const [isStreaming, setIsStreaming] = React.useState(false)
  const [exitCode, setExitCode] = React.useState<number | undefined>(0)
  const timerRef = React.useRef<ReturnType<typeof setInterval> | null>(null)

  const activeScenario =
    CLI_SCENARIOS.find((item) => item.id === scenarioId) ?? CLI_SCENARIOS[0]

  const stopStream = React.useCallback(() => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  React.useEffect(() => {
    return () => stopStream()
  }, [stopStream])

  const runScenario = React.useCallback(
    (scenario: CliScenario) => {
      stopStream()
      if (motionDisabled) {
        setVisibleCount(scenario.lines.length)
        setIsStreaming(false)
        setExitCode(0)
        return
      }

      setVisibleCount(1)
      setIsStreaming(true)
      setExitCode(undefined)

      let current = 1
      const stepMs = Math.round(135 / Math.max(0.25, timeScale))
      timerRef.current = setInterval(() => {
        current += 1
        if (current >= scenario.lines.length) {
          stopStream()
          setVisibleCount(scenario.lines.length)
          setIsStreaming(false)
          setExitCode(0)
          return
        }
        setVisibleCount(current)
      }, stepMs)
    },
    [motionDisabled, stopStream, timeScale]
  )

  const handleSelectScenario = (nextValue: unknown) => {
    const next = CLI_SCENARIOS.find((item) => item.id === nextValue)
    if (!next) return
    setScenarioId(next.id)
    runScenario(next)
  }

  const output = activeScenario.lines
    .slice(0, visibleCount)
    .map((line) => line.replace("{version}", cliVersion))
    .join("\n")

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <Tabs value={scenarioId} onValueChange={handleSelectScenario}>
          <TabsList className="h-9">
            {CLI_SCENARIOS.map((item) => (
              <TabsTrigger
                key={item.id}
                value={item.id}
                className="px-3 font-mono text-xs"
              >
                {item.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <Button
          variant="outline"
          size="xs"
          disabled={isStreaming}
          onClick={() => runScenario(activeScenario)}
        >
          <PlayIcon data-icon="inline-start" />
          {isStreaming ? runningLabel : replayLabel}
        </Button>
      </div>

      <Terminal
        command={activeScenario.command}
        output={output}
        isStreaming={isStreaming}
        exitCode={exitCode}
        collapsible={false}
        autoCollapse={false}
        defaultOpen
      >
        <TerminalHeader>
          <TerminalTitle />
          <TerminalActions>
            <TerminalStatus />
            <TerminalCopyButton />
          </TerminalActions>
        </TerminalHeader>
        <TerminalContent maxHeight={300} />
      </Terminal>
    </div>
  )
}

export function CliPageView({
  cliVersion,
  highlightedLauncherCommands,
  highlightedInitCommands,
  highlightedAddCommands,
  highlightedDiffCommands,
  highlightedAutomationSnippet,
}: {
  cliVersion: string
  highlightedLauncherCommands: Partial<Record<PackageManager, string>>
  highlightedInitCommands: Partial<Record<PackageManager, string>>
  highlightedAddCommands: Partial<Record<PackageManager, string>>
  highlightedDiffCommands: Partial<Record<PackageManager, string>>
  highlightedAutomationSnippet: string
}) {
  const t = useSiteTranslations("systemPages.cli")
  const { locale } = useSiteLocale()
  const isZh = locale === "zh-Hans"

  return (
    <SystemPageFrame
      activeKey="cli"
      title={t("title")}
      description={t("description")}
    >
      {/* Version & requirements badges */}
      <div className="flex flex-wrap items-center gap-2 -mt-5">
        <Badge variant="secondary" className="font-mono text-[11px]">
          velvet-cli@{cliVersion}
        </Badge>
        <Badge variant="outline" className="text-[11px] font-normal text-muted-foreground">
          {t("requirementsNote")}
        </Badge>
      </div>

      {/* Interactive CLI Terminal Showcase */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            {t("playgroundHeading")}
          </h2>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {t("playgroundCaption")}
          </p>
        </div>

        <CliLiveShowcase
          cliVersion={cliVersion}
          replayLabel={t("replayButton")}
          runningLabel={t("runningButton")}
        />
      </section>

      {/* Quick Start Steps */}
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          {t("quickStartHeading")}
        </h2>

        <div className="flex flex-col gap-7 border-l border-border pl-6">
          <div className="relative flex flex-col gap-3">
            <span className="absolute -left-[35px] flex size-6 items-center justify-center rounded-full border border-border bg-background font-mono text-xs font-medium">
              1
            </span>
            <div className="flex flex-col gap-1">
              <h3 className="text-sm font-semibold text-foreground">
                {t("step1Title")}
              </h3>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {t("step1Hint")}
              </p>
            </div>
            <CliCommand
              mode="custom"
              commands={{
                pnpm: "pnpm dlx velvet-cli@latest",
                npm: "npx velvet-cli@latest",
                yarn: "yarn dlx velvet-cli@latest",
                bun: "bunx velvet-cli@latest",
              }}
              highlightedCommands={highlightedLauncherCommands}
            />
            <CliCommand
              mode="custom"
              commands={{
                pnpm: "pnpm dlx velvet-cli@latest init button dialog",
                npm: "npx velvet-cli@latest init button dialog",
                yarn: "yarn dlx velvet-cli@latest init button dialog",
                bun: "bunx velvet-cli@latest init button dialog",
              }}
              highlightedCommands={highlightedInitCommands}
            />
          </div>

          <div className="relative flex flex-col gap-3">
            <span className="absolute -left-[35px] flex size-6 items-center justify-center rounded-full border border-border bg-background font-mono text-xs font-medium">
              2
            </span>
            <div className="flex flex-col gap-1">
              <h3 className="text-sm font-semibold text-foreground">
                {t("step2Title")}
              </h3>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {t("step2Hint")}
              </p>
            </div>
            <CliCommand
              mode="velvet-add"
              target="stack-trace code-block"
              highlightedCommands={highlightedAddCommands}
            />
          </div>

          <div className="relative flex flex-col gap-3">
            <span className="absolute -left-[35px] flex size-6 items-center justify-center rounded-full border border-border bg-background font-mono text-xs font-medium">
              3
            </span>
            <div className="flex flex-col gap-1">
              <h3 className="text-sm font-semibold text-foreground">
                {t("step3Title")}
              </h3>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {t("step3Hint")}
              </p>
            </div>
            <CliCommand
              mode="custom"
              commands={{
                pnpm: "pnpm dlx velvet-cli@latest add button --diff",
                npm: "npx velvet-cli@latest add button --diff",
                yarn: "yarn dlx velvet-cli@latest add button --diff",
                bun: "bunx velvet-cli@latest add button --diff",
              }}
              highlightedCommands={highlightedDiffCommands}
            />
          </div>
        </div>
      </section>

      {/* Command Reference Table */}
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          {t("commandsHeading")}
        </h2>
        <div className="overflow-hidden rounded-3xl border border-border/80 bg-card/65">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/35 hover:bg-muted/35">
                <TableHead className="w-[240px] text-xs">
                  {t("colCommand")}
                </TableHead>
                <TableHead className="text-xs">{t("colAction")}</TableHead>
                <TableHead className="hidden w-[210px] text-xs md:table-cell">
                  {t("colFlags")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {CLI_COMMAND_ROWS.map((row) => (
                <TableRow key={row.command}>
                  <TableCell className="align-top font-mono text-xs font-medium text-foreground">
                    {row.command}
                  </TableCell>
                  <TableCell className="align-top text-xs leading-relaxed text-muted-foreground">
                    {isZh ? row.actionZh : row.actionEn}
                  </TableCell>
                  <TableCell className="hidden align-top font-mono text-[11px] text-muted-foreground md:table-cell">
                    {row.flags}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>

      {/* Architecture Highlights + Automation Snippet */}
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          {t("workflowsHeading")}
        </h2>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <Card size="sm" className="rounded-3xl bg-card/65 shadow-none">
            <CardHeader className="gap-1.5">
              <div className="flex items-center gap-2 text-foreground">
                <SparklesIcon className="size-4 text-primary" />
                <CardTitle className="text-sm">{t("feature1Title")}</CardTitle>
              </div>
              <CardDescription className="text-xs leading-relaxed">
                {t("feature1Description")}
              </CardDescription>
            </CardHeader>
          </Card>

          <Card size="sm" className="rounded-3xl bg-card/65 shadow-none">
            <CardHeader className="gap-1.5">
              <div className="flex items-center gap-2 text-foreground">
                <ShieldCheckIcon className="size-4 text-primary" />
                <CardTitle className="text-sm">{t("feature2Title")}</CardTitle>
              </div>
              <CardDescription className="text-xs leading-relaxed">
                {t("feature2Description")}
              </CardDescription>
            </CardHeader>
          </Card>

          <Card size="sm" className="rounded-3xl bg-card/65 shadow-none">
            <CardHeader className="gap-1.5">
              <div className="flex items-center gap-2 text-foreground">
                <TerminalSquareIcon className="size-4 text-primary" />
                <CardTitle className="text-sm">{t("feature3Title")}</CardTitle>
              </div>
              <CardDescription className="text-xs leading-relaxed">
                {t("feature3Description")}
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        <CodeBlock
          code={CLI_AUTOMATION_SNIPPET}
          highlightedHtml={highlightedAutomationSnippet}
          language="bash"
          filename={t("automationSnippetTitle")}
        />
      </section>
    </SystemPageFrame>
  )
}
