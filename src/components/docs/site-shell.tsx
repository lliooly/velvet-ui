"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter, useSelectedLayoutSegment } from "next/navigation"
import {
  BookOpenIcon,
  ComponentIcon,
  GlobeIcon,
  LayersIcon,
  MonitorIcon,
  MoonIcon,
  SearchIcon,
  SparklesIcon,
  SunIcon,
} from "lucide-react"

import {
  AI_ELEMENTS_NAV,
  COMPONENT_NAV,
  GETTING_STARTED_NAV,
  SYSTEM_NAV,
} from "@/data/docs-nav"
import { useSiteLocale, useSiteTranslations } from "@/data/site-i18n"
import { useColorMode, type ColorModeId } from "@/lib/color-mode"
import { DocsSidebar } from "@/components/docs/docs-sidebar"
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
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { LocaleSwitcher } from "@/components/ui/locale-switcher"
import {
  Navbar,
  NavbarActions,
  NavbarContent,
} from "@/components/ui/navbar"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"

function HeaderSidebarTrigger() {
  const { state, isMobile } = useSidebar()
  if (!isMobile && state === "expanded") return null
  return <SidebarTrigger />
}

export function SiteShell({ children }: { children: React.ReactNode }) {
  const segment = useSelectedLayoutSegment()
  return segment === "starter" || segment === "create" ? children : <DocsShell>{children}</DocsShell>
}

function DocsShell({ children }: { children: React.ReactNode }) {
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
    <SidebarProvider>
      <DocsSidebar />

      <SidebarInset className="min-w-0">
        {/* Progressive Blur Top Navbar */}
        <Navbar>
          <NavbarContent>
            <div className="flex items-center gap-2">
              <HeaderSidebarTrigger />
              <Link href="/create" className="text-sm font-medium hover:underline">Create</Link>
            </div>

            <NavbarActions>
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
                        onSelect={() =>
                          runCommand(() => setDarkMode("light"))
                        }
                      >
                        <SunIcon className="size-4 text-muted-foreground" />
                        <span>{tAppearance("light")}</span>
                        <CommandShortcut>
                          {tCmd("shortcutAppearance")}
                        </CommandShortcut>
                      </CommandItem>
                      <CommandItem
                        value={`dark ${tAppearance("dark")} mode theme appearance`}
                        onSelect={() =>
                          runCommand(() => setDarkMode("dark"))
                        }
                      >
                        <MoonIcon className="size-4 text-muted-foreground" />
                        <span>{tAppearance("dark")}</span>
                        <CommandShortcut>
                          {tCmd("shortcutAppearance")}
                        </CommandShortcut>
                      </CommandItem>
                      <CommandItem
                        value={`system ${tAppearance("system")} mode theme auto`}
                        onSelect={() =>
                          runCommand(() => setDarkMode("system"))
                        }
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

        {/* Page Content */}
        <div className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-10 lg:py-10">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
