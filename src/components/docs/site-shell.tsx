"use client"

import * as React from "react"
import Link from "next/link"
import {
  usePathname,
  useRouter,
  useSelectedLayoutSegment,
} from "next/navigation"
import {
  BookOpenIcon,
  ComponentIcon,
  GlobeIcon,
  HomeIcon,
  LayersIcon,
  MenuIcon,
  MonitorIcon,
  MoonIcon,
  SearchIcon,
  SparklesIcon,
  SunIcon,
} from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import {
  AI_ELEMENTS_NAV,
  COMPONENT_NAV,
  GETTING_STARTED_NAV,
  SYSTEM_NAV,
} from "@/data/docs-nav"
import { useSiteLocale, useSiteTranslations } from "@/data/site-i18n"
import { useColorMode, type ColorModeId } from "@/lib/color-mode"
import { useVelvetMotion, useVelvetSpring } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { DocsSidebar } from "@/components/docs/docs-sidebar"
import { VelvetBrandLink } from "@/components/docs/velvet-logo-easter-egg"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  ColorModePicker,
  ColorSwatchGlyph,
} from "@/components/ui/color-mode-picker"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command"
import { ModeToggle, useDarkMode } from "@/components/ui/dark-mode"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { LocaleSwitcher } from "@/components/ui/locale-switcher"
import {
  Navbar,
  NavbarActions,
  NavbarBrand,
  NavbarContent,
  NavbarLink,
  NavbarNav,
} from "@/components/ui/navbar"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const TOP_NAV_ITEMS = [
  { key: "home", href: "/" },
  { key: "docs", href: "/docs/introduction" },
  { key: "components", href: "/docs/components" },
  { key: "create", href: "/create" },
] as const

function isTopNavActive(
  key: (typeof TOP_NAV_ITEMS)[number]["key"],
  pathname: string
) {
  if (key === "home") return pathname === "/"
  if (key === "components") {
    return (
      pathname === "/docs/components" ||
      pathname.startsWith("/docs/components/")
    )
  }
  if (key === "docs") {
    return (
      pathname.startsWith("/docs") && !pathname.startsWith("/docs/components")
    )
  }
  return pathname === "/create" || pathname.startsWith("/create/")
}

function CollapsedSidebarFloatingTrigger() {
  const { state, isMobile } = useSidebar()
  const tNav = useSiteTranslations("nav")
  const { disabled } = useVelvetMotion()
  const gentle = useVelvetSpring("gentle")

  const visible = !isMobile && state === "collapsed"

  return (
    <AnimatePresence initial={false}>
      {visible ? (
        <motion.div
          key="collapsed-sidebar-trigger"
          initial={disabled ? false : { opacity: 0, scale: 0.88, x: -8 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          exit={disabled ? undefined : { opacity: 0, scale: 0.88, x: -8 }}
          transition={disabled ? { duration: 0 } : gentle}
          className="fixed top-[4.25rem] left-4 z-30 hidden sm:left-5 md:flex"
        >
          <Tooltip>
            <TooltipTrigger
              render={
                <SidebarTrigger
                  variant="outline"
                  aria-label={tNav("top.expandSidebar")}
                  className="bg-background/85 text-muted-foreground shadow-xs backdrop-blur-md hover:text-foreground"
                />
              }
            />
            <TooltipContent side="right">
              <span>{tNav("top.expandSidebar")}</span>
              <KbdGroup>
                <Kbd className="h-4.5 min-w-4.5 px-1 text-[10px]">⌘</Kbd>
                <Kbd className="h-4.5 min-w-4.5 px-1 text-[10px]">B</Kbd>
              </KbdGroup>
            </TooltipContent>
          </Tooltip>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}

function DocsContentContainer({ children }: { children: React.ReactNode }) {
  const { state, isMobile } = useSidebar()
  const isDesktopCollapsed = !isMobile && state === "collapsed"

  return (
    <div
      className={cn(
        "min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-10 lg:py-10",
        isDesktopCollapsed && "md:pl-16 xl:pl-10"
      )}
    >
      {children}
    </div>
  )
}

export function SiteShell({ children }: { children: React.ReactNode }) {
  const segment = useSelectedLayoutSegment()
  if (segment === "starter") {
    return children
  }
  return (
    <AppShell
      showSidebar={segment === "docs"}
      compactNavbar={segment === "create"}
    >
      {children}
    </AppShell>
  )
}

function AppShell({
  showSidebar,
  compactNavbar = false,
  children,
}: {
  showSidebar: boolean
  compactNavbar?: boolean
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const { setDarkMode } = useDarkMode()
  const { presets: colorPresets, setColorMode } = useColorMode()
  const { locales, setLocale } = useSiteLocale()
  const tNav = useSiteTranslations("nav")
  const tCmd = useSiteTranslations("command")
  const tAppearance = useSiteTranslations("appearance")
  const tColor = useSiteTranslations("colorMode")
  const tLocale = useSiteTranslations("locale")

  const [commandOpen, setCommandOpen] = React.useState(false)

  // Global ⌘K / Ctrl+K shortcut for Command Palette
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setCommandOpen((prev) => !prev)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  const runCommand = React.useCallback((action: () => void) => {
    setCommandOpen(false)
    action()
  }, [])

  const appearanceLabels = React.useMemo(
    () => ({
      light: tAppearance("light"),
      dark: tAppearance("dark"),
      system: tAppearance("system"),
      ariaLabel: tAppearance("ariaLabel"),
      tooltipPrefix: tAppearance("label"),
    }),
    [tAppearance]
  )

  const colorLabels = React.useMemo(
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

  return (
    <SidebarProvider className="flex-col">
      {/* Full-width Progressive Blur Top Navbar */}
      <Navbar
        blurClassName={compactNavbar ? "h-14" : undefined}
        className={compactNavbar ? "border-b border-border/75" : undefined}
      >
        <NavbarContent className="px-4 sm:px-5 lg:px-5">
          <div className="flex min-w-0 items-center gap-3 sm:gap-5">
            {showSidebar ? (
              <SidebarTrigger
                aria-label={tNav("top.expandSidebar")}
                className="-ml-1.5 text-muted-foreground hover:text-foreground md:hidden"
              />
            ) : null}

            <NavbarBrand>
              <VelvetBrandLink />
            </NavbarBrand>

            <NavbarNav className="hidden sm:flex">
              {TOP_NAV_ITEMS.map((item) => (
                <NavbarLink
                  key={item.key}
                  render={<Link href={item.href} />}
                  isActive={isTopNavActive(item.key, pathname)}
                >
                  {tNav(`top.${item.key}`)}
                </NavbarLink>
              ))}
            </NavbarNav>
          </div>

          <NavbarActions>
            {/* Mobile quick nav menu when outside docs sidebar */}
            {!showSidebar ? (
              <div className="sm:hidden">
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        variant="outline"
                        size="icon-sm"
                        aria-label={tNav("top.menuAria")}
                      >
                        <MenuIcon className="size-4" />
                      </Button>
                    }
                  />
                  <DropdownMenuContent align="end" className="min-w-40">
                    {TOP_NAV_ITEMS.map((item) => (
                      <DropdownMenuItem
                        key={item.key}
                        render={<Link href={item.href} />}
                      >
                        {tNav(`top.${item.key}`)}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : null}

            {/* Native CommandDialog with trigger for true shared-element morph */}
            <CommandDialog
              open={commandOpen}
              onOpenChange={setCommandOpen}
              title={tCmd("dialogTitle")}
              description={tCmd("dialogDescription")}
              trigger={
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 gap-2 px-3 text-xs text-muted-foreground sm:w-auto sm:min-w-44 sm:justify-between"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <SearchIcon className="size-3.5" />
                    <span className="hidden sm:inline">
                      {tCmd("searchPlaceholder")}
                    </span>
                  </span>
                  <KbdGroup className="hidden sm:inline-flex">
                    <Kbd className="h-4.5 min-w-4.5 px-1 text-[10px]">⌘</Kbd>
                    <Kbd className="h-4.5 min-w-4.5 px-1 text-[10px]">K</Kbd>
                  </KbdGroup>
                </Button>
              }
            >
              <Command>
                <CommandInput placeholder={tCmd("inputPlaceholder")} />
                <CommandList>
                  <CommandEmpty>{tCmd("empty")}</CommandEmpty>

                  <CommandGroup heading={tNav("groups.gettingStarted")}>
                    <CommandItem
                      value={`Home ${tNav("top.home")} landing`}
                      onSelect={() => runCommand(() => router.push("/"))}
                    >
                      <HomeIcon className="size-4 text-muted-foreground" />
                      <span>{tNav("top.home")}</span>
                    </CommandItem>
                    {GETTING_STARTED_NAV.map((item) => {
                      const label = item.navKey
                        ? tNav(`items.${item.navKey}`)
                        : item.title
                      return (
                        <CommandItem
                          key={item.href}
                          value={`${item.title} ${label} docs guide`}
                          onSelect={() =>
                            runCommand(() => router.push(item.href))
                          }
                        >
                          <BookOpenIcon className="size-4 text-muted-foreground" />
                          <span>{label}</span>
                        </CommandItem>
                      )
                    })}
                    <CommandItem
                      value={`Create ${tNav("top.create")} studio workbench preset`}
                      onSelect={() => runCommand(() => router.push("/create"))}
                    >
                      <SparklesIcon className="size-4 text-muted-foreground" />
                      <span>{tNav("top.create")}</span>
                    </CommandItem>
                  </CommandGroup>

                  <CommandSeparator />

                  <CommandGroup heading={tNav("groups.system")}>
                    {SYSTEM_NAV.map((item) => {
                      const label = item.navKey
                        ? tNav(`items.${item.navKey}`)
                        : item.title
                      return (
                        <CommandItem
                          key={item.href}
                          value={`${item.title} ${label} system api`}
                          onSelect={() =>
                            runCommand(() => router.push(item.href))
                          }
                        >
                          <LayersIcon className="size-4 text-muted-foreground" />
                          <span>{label}</span>
                        </CommandItem>
                      )
                    })}
                  </CommandGroup>

                  <CommandSeparator />

                  <CommandGroup heading={tNav("groups.components")}>
                    {COMPONENT_NAV.map((item) => (
                      <CommandItem
                        key={item.href}
                        value={`${item.title} ${item.badge ?? ""} component`}
                        onSelect={() =>
                          runCommand(() => router.push(item.href))
                        }
                      >
                        <ComponentIcon className="size-4 text-muted-foreground" />
                        <span>{item.title}</span>
                        {item.badge ? (
                          <Badge
                            variant="outline"
                            disableMotion
                            className="ml-auto h-4 px-1.5 font-mono text-[10px]"
                          >
                            {item.badge === "Legacy"
                              ? tNav("legacy")
                              : item.badge}
                          </Badge>
                        ) : null}
                      </CommandItem>
                    ))}
                  </CommandGroup>

                  <CommandSeparator />

                  <CommandGroup heading={tNav("groups.aiElements")}>
                    {AI_ELEMENTS_NAV.map((item) => (
                      <CommandItem
                        key={item.href}
                        value={`${item.title} ai elements agent`}
                        onSelect={() =>
                          runCommand(() => router.push(item.href))
                        }
                      >
                        <SparklesIcon className="size-4 text-muted-foreground" />
                        <span>{item.title}</span>
                      </CommandItem>
                    ))}
                  </CommandGroup>

                  <CommandSeparator />

                  <CommandGroup heading={tCmd("appearanceGroup")}>
                    <CommandItem
                      value={`light ${tAppearance("light")} mode theme appearance`}
                      onSelect={() => runCommand(() => setDarkMode("light"))}
                    >
                      <SunIcon className="size-4 text-muted-foreground" />
                      <span>{tAppearance("light")}</span>
                      <CommandShortcut>
                        {tCmd("shortcutAppearance")}
                      </CommandShortcut>
                    </CommandItem>
                    <CommandItem
                      value={`dark ${tAppearance("dark")} mode theme appearance`}
                      onSelect={() => runCommand(() => setDarkMode("dark"))}
                    >
                      <MoonIcon className="size-4 text-muted-foreground" />
                      <span>{tAppearance("dark")}</span>
                      <CommandShortcut>
                        {tCmd("shortcutAppearance")}
                      </CommandShortcut>
                    </CommandItem>
                    <CommandItem
                      value={`system ${tAppearance("system")} mode theme auto`}
                      onSelect={() => runCommand(() => setDarkMode("system"))}
                    >
                      <MonitorIcon className="size-4 text-muted-foreground" />
                      <span>{tAppearance("system")}</span>
                      <CommandShortcut>
                        {tCmd("shortcutAppearance")}
                      </CommandShortcut>
                    </CommandItem>
                  </CommandGroup>

                  <CommandSeparator />

                  <CommandGroup heading={tCmd("colorModeGroup")}>
                    {colorPresets.map((preset) => (
                      <CommandItem
                        key={preset.id}
                        value={`${preset.id} ${preset.label} ${colorLabels.presets[preset.id]} color accent`}
                        onSelect={() =>
                          runCommand(() => setColorMode(preset.id))
                        }
                      >
                        <ColorSwatchGlyph
                          id={preset.id}
                          color={preset.swatch}
                          className="size-4"
                        />
                        <span>{colorLabels.presets[preset.id]}</span>
                        <CommandShortcut>
                          {tCmd("shortcutColor")}
                        </CommandShortcut>
                      </CommandItem>
                    ))}
                  </CommandGroup>

                  <CommandSeparator />

                  <CommandGroup heading={tCmd("languageGroup")}>
                    {locales.map((item) => (
                      <CommandItem
                        key={item.code}
                        value={`${item.code} ${item.name} ${item.englishName} language locale i18n`}
                        onSelect={() =>
                          runCommand(() => {
                            void setLocale(item.code)
                          })
                        }
                      >
                        <GlobeIcon className="size-4 text-muted-foreground" />
                        <span>{item.name}</span>
                        <CommandShortcut>
                          {tCmd("shortcutLanguage")}
                        </CommandShortcut>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </CommandDialog>

            <LocaleSwitcher
              variant="compact"
              ariaLabel={tLocale("ariaLabel")}
              tooltipPrefix={tLocale("label")}
            />
            <ColorModePicker variant="icon" labels={colorLabels} />
            <ModeToggle variant="dropdown" labels={appearanceLabels} />
          </NavbarActions>
        </NavbarContent>
      </Navbar>

      {/* Body Area: Docs layout with below-navbar sidebar, or full-width Home */}
      {showSidebar ? (
        <div className="relative flex min-w-0 flex-1">
          <DocsSidebar />
          <CollapsedSidebarFloatingTrigger />
          <SidebarInset className="min-w-0">
            <DocsContentContainer>{children}</DocsContentContainer>
          </SidebarInset>
        </div>
      ) : (
        <main className="min-w-0 flex-1">{children}</main>
      )}
    </SidebarProvider>
  )
}
