export const INSTALLATION_PACKAGE_STYLES_SNIPPET = `@import "tailwindcss";
@import "velvet-kit/styles.css";`

export const INSTALLATION_PACKAGE_PROVIDER_SNIPPET = `import { VelvetMotionProvider } from "velvet-kit/motion"
import { ColorModeProvider } from "velvet-kit/color-mode"
import { DarkModeProvider } from "velvet-kit/dark-mode"

export function Providers({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <DarkModeProvider>
      <ColorModeProvider>
        <VelvetMotionProvider reducedMotion="user">
          {children}
        </VelvetMotionProvider>
      </ColorModeProvider>
    </DarkModeProvider>
  )
}`

export const INSTALLATION_PACKAGE_USAGE_SNIPPET = `import { Button } from "velvet-kit/button"

export function Example() {
  return <Button>Get Started</Button>
}`

export const SYSTEM_PACKAGE_IMPORTS = {
  motion: `import { VelvetMotionProvider, velvetSprings } from "velvet-kit/motion"`,
  "progressive-blur": `import { ProgressiveBlur } from "velvet-kit/progressive-blur"`,
  "dark-mode": `import { DarkModeProvider, ModeSwitcher, ModeToggle } from "velvet-kit/dark-mode"`,
  "color-mode-picker": `import { ColorModeProvider } from "velvet-kit/color-mode"\nimport { ColorModePicker } from "velvet-kit/color-mode-picker"`,
  i18n: `import { createTypedI18n, defineCatalog, defineMessages } from "velvet-kit/i18n"\nimport { LocaleSwitcher } from "velvet-kit/locale-switcher"`,
} as const

export const INSTALLATION_COMPONENTS_JSON_SNIPPET = `{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "base-luma",
  "rsc": true,
  "tsx": true,
  "registries": {
    "@velvet": "https://velvet.shishishi.cc/r/{name}.json"
  }
}`

export const INSTALLATION_PROVIDER_SNIPPET = `import { VelvetMotionProvider } from "@/lib/motion"
import { ColorModeProvider } from "@/lib/color-mode"
import { DarkModeProvider } from "@/components/ui/dark-mode"

export function Providers({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <DarkModeProvider>
      <ColorModeProvider>
        <VelvetMotionProvider reducedMotion="user">
          {children}
        </VelvetMotionProvider>
      </ColorModeProvider>
    </DarkModeProvider>
  )
}`

export const PROGRESSIVE_BLUR_PREVIEW_CODE = `import { ProgressiveBlur } from "@/components/ui/progressive-blur"

export function ProgressiveBlurDemo() {
  return (
    <div className="relative h-96 overflow-hidden rounded-3xl border">
      <ProgressiveBlur
        direction="top"
        blur={20}
        className="z-10 h-24"
      />
      <ProgressiveBlur
        direction="bottom"
        blur={20}
        className="z-10 h-24"
      />
      <div className="h-full overflow-y-auto px-6 py-14">
        {/* Scrollable content */}
      </div>
    </div>
  )
}`

export const PROGRESSIVE_BLUR_USAGE_CODE = `import { ProgressiveBlur } from "@/components/ui/progressive-blur"

<div className="relative h-80 overflow-hidden">
  <ProgressiveBlur
    direction="top"
    blur={20}
    className="z-10 h-20"
  />
  <ProgressiveBlur
    direction="bottom"
    blur={20}
    className="z-10 h-20"
  />
  {/* Scrollable content */}
</div>`

export const DARK_MODE_CSS_SNIPPET = `:root {
  color-scheme: light dark;
}

.light {
  color-scheme: light;
}

.dark {
  color-scheme: dark;
}

/* Radial View Transition */
html[data-velvet-theme-transition="radial"]::view-transition-old(root),
html[data-velvet-theme-transition="radial"]::view-transition-new(root) {
  animation: none;
  mix-blend-mode: normal;
}

html[data-velvet-theme-transition="radial"]::view-transition-old(root) {
  z-index: 1;
}

html[data-velvet-theme-transition="radial"]::view-transition-new(root) {
  z-index: 9999;
}

@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*),
  ::view-transition-old(*),
  ::view-transition-new(*) {
    animation: none !important;
  }
}`

export const DARK_MODE_LAYOUT_SNIPPET = `import type { Viewport } from "next"
import { DarkModeProvider } from "@/components/ui/dark-mode"

export const viewport: Viewport = {
  colorScheme: "light dark",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <DarkModeProvider>{children}</DarkModeProvider>
      </body>
    </html>
  )
}`

export const DARK_MODE_USAGE_SNIPPET = `import {
  ModeSwitcher,
  ModeToggle,
} from "@/components/ui/dark-mode"

// Dropdown (Light / Dark / System)
<ModeToggle />

// Single-click toggle
<ModeToggle variant="cycle" />

// Segmented switcher
<ModeSwitcher />`

export const COLOR_MODE_ANTI_FOUC_SNIPPET = `// src/app/layout.tsx (<head>)
const THEME_INIT = \`
  (function () {
    try {
      var v = localStorage.getItem("velvet-color-mode");
      if (v && v !== "neutral") {
        document.documentElement.setAttribute("data-accent", v);
      }
    } catch (e) {}
  })();
\`

export default function RootLayout({ children }: LayoutProps) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: THEME_INIT }}
        />
      </head>
      <body>{children}</body>
    </html>
  )
}`

export const LOCALIZATION_CATALOG_SNIPPET = `import {
  createTypedI18n,
  defineCatalog,
  defineMessages,
} from "@/lib/i18n"

const en = defineMessages({
  deploy: {
    comment: "Release queue count",
    plural: {
      "=0": "No services queued",
      one: "{count, number} service queued",
      other: "{count, number} services queued",
    },
  },
  banner:
    "Press {shortcut} or read <docs>release policy</docs>.",
})

export const appCatalog = defineCatalog({
  sourceLocale: "en",
  locales: [
    {
      code: "en",
      name: "English",
      englishName: "English",
      shortLabel: "EN",
    },
    {
      code: "zh-Hans",
      name: "简体中文",
      englishName: "Chinese",
      shortLabel: "中",
    },
    {
      code: "ar",
      name: "العربية",
      englishName: "Arabic",
      dir: "rtl",
    },
  ] as const,
  messages: {
    en,
    "zh-Hans": {
      /* ... */
    },
  },
  loaders: {
    ar: () => import("./locales/ar"),
  },
})

export const {
  I18nProvider,
  useTranslations,
  useLocale,
  useFormatter,
  LocalizedText,
  createServerTranslator,
} = createTypedI18n(appCatalog)`

export const LOCALIZATION_MOUNT_SNIPPET = `// 1. Mount in src/components/providers.tsx
<I18nProvider detectBrowserLocale persist>
  {children}
</I18nProvider>

// 2. Typed hooks
const t = useTranslations()
const format = useFormatter()

t("deploy", { count: 3 })
format.currency(4920.5, "USD")

// 3. Language switcher
<LocaleSwitcher variant="compact" />`

export const LOCALIZATION_SSR_SNIPPET = `import { cookies, headers } from "next/headers"
import {
  LOCALE_COOKIE_NAME,
  matchBestLocale,
  parseAcceptLanguage,
} from "@/lib/i18n"
import {
  appCatalog,
  createServerTranslator,
} from "@/data/app-i18n"

export async function getRequestLocale() {
  const cookieStore = await cookies()
  const headerStore = await headers()
  const cookieLocale = cookieStore.get(LOCALE_COOKIE_NAME)?.value
  const accept = parseAcceptLanguage(
    headerStore.get("accept-language")
  )
  const supported = appCatalog.locales.map((l) => l.code)

  return matchBestLocale(
    cookieLocale ? [cookieLocale, ...accept] : accept,
    supported,
    appCatalog.sourceLocale
  )
}

const locale = await getRequestLocale()
const { t, format, dir } = createServerTranslator(locale)`
