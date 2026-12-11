"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  BookOpenIcon,
  ComponentIcon,
  LayersIcon,
  MenuIcon,
  MonitorIcon,
  MoonIcon,
  SearchIcon,
  SparklesIcon,
  SunIcon,
} from "lucide-react"
import { useTheme } from "next-themes"

import {
  COMPONENT_NAV,
  COMPONENT_SLUGS,
  GETTING_STARTED_NAV,
} from "@/data/docs-nav"
import { DocsSidebar } from "@/components/docs/docs-sidebar"
import { ThemeToggle } from "@/components/playground/theme-toggle"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card"
import { Progress } from "@/components/ui/progress"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

const HEADER_LINKS = [
  { label: "Docs", href: "/docs/installation", matchPrefix: "/docs/installation" },
  { label: "Components", href: "/docs/components/button", matchPrefix: "/docs/components" },
  { label: "Motion", href: "/docs/motion", matchPrefix: "/docs/motion" },
  { label: "Lab", href: "/docs/playground", matchPrefix: "/docs/playground" },
] as const

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { setTheme } = useTheme()

  const [openPath, setOpenPath] = React.useState<string | null>(null)
  const [commandOpen, setCommandOpen] = React.useState(false)

  const mobileOpen = openPath === pathname
  const setMobileOpen = React.useCallback(
    (next: boolean | ((prev: boolean) => boolean)) => {
      setOpenPath((prev) => {
        const isOpen = prev === pathname
        const target = typeof next === "function" ? next(isOpen) : next
        return target ? pathname : null
      })
    },
    [pathname]
  )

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

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Progressive Blur Top Header */}
      <header className="sticky top-0 z-40">
        {/* Multi-layer progressive blur backdrop (no hard bottom border) */}
        <div aria-hidden="true" className="velvet-progressive-blur">
          <div className="velvet-progressive-blur-layer" data-layer="1" />
          <div className="velvet-progressive-blur-layer" data-layer="2" />
          <div className="velvet-progressive-blur-layer" data-layer="3" />
          <div className="velvet-progressive-blur-layer" data-layer="4" />
          <div className="velvet-progressive-blur-layer" data-layer="5" />
          <div className="velvet-progressive-blur-layer" data-layer="6" />
          <div className="velvet-progressive-blur-tint" />
        </div>

        <div className="relative z-10 mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Mobile Sheet Navigation */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Open navigation"
                    className="md:hidden"
                  >
                    <MenuIcon />
                  </Button>
                }
              />
              <SheetContent side="left" className="w-80 p-0">
                <SheetHeader className="border-b border-border/60 px-5 py-4">
                  <SheetTitle className="flex items-center gap-2.5 text-sm">
                    <span className="flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <SparklesIcon className="size-3" />
                    </span>
                    Velvet UI
                  </SheetTitle>
                </SheetHeader>
                <div className="flex-1 overflow-hidden p-4">
                  <DocsSidebar onNavigate={() => setMobileOpen(false)} />
                </div>
              </SheetContent>
            </Sheet>

            {/* Brand */}
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_2px_8px_rgba(0,0,0,0.12)]">
                <SparklesIcon className="size-3.5" />
              </span>
              <span className="text-sm font-semibold tracking-tight">
                Velvet UI
              </span>
              <Badge
                variant="outline"
                disableMotion
                className="hidden font-mono text-[10.5px] text-muted-foreground sm:inline-flex"
              >
                base-luma × Motion
              </Badge>
            </Link>

            {/* Top Nav Links using Velvet Button */}
            <nav
              aria-label="Primary navigation"
              className="ml-2 hidden items-center gap-1 md:flex"
            >
              {HEADER_LINKS.map((link) => {
                const active = pathname.startsWith(link.matchPrefix)
                return (
                  <Link key={link.href} href={link.href}>
                    <Button
                      variant={active ? "secondary" : "ghost"}
                      size="sm"
                      className="h-8 px-3 text-xs"
                    >
                      {link.label}
                    </Button>
                  </Link>
                )
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            {/* Native CommandDialog with trigger for true shared-element morph */}
            <CommandDialog
              open={commandOpen}
              onOpenChange={setCommandOpen}
              title="Search Velvet UI"
              description="Jump to any component, guide, or action."
              trigger={
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 gap-2 px-3 text-xs text-muted-foreground sm:w-44 sm:justify-between lg:w-52"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <SearchIcon className="size-3.5" />
                    <span className="hidden sm:inline">Search docs...</span>
                  </span>
                  <Badge
                    variant="secondary"
                    disableMotion
                    className="hidden h-4 px-1.5 font-mono text-[10px] text-muted-foreground sm:inline-flex"
                  >
                    ⌘K
                  </Badge>
                </Button>
              }
            >
              <Command>
                <CommandInput placeholder="Search components, guides, or theme..." />
                <CommandList>
                  <CommandEmpty>No matching pages or components.</CommandEmpty>
                  <CommandGroup heading="Getting Started">
                    {GETTING_STARTED_NAV.map((item) => (
                      <CommandItem
                        key={item.href}
                        value={`${item.title} docs guide`}
                        onSelect={() => runCommand(() => router.push(item.href))}
                      >
                        <BookOpenIcon className="size-4 text-muted-foreground" />
                        <span>{item.title}</span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                  <CommandSeparator />
                  <CommandGroup heading={`Components (${COMPONENT_NAV.length})`}>
                    {COMPONENT_NAV.map((item) => (
                      <CommandItem
                        key={item.href}
                        value={`${item.title} component`}
                        onSelect={() => runCommand(() => router.push(item.href))}
                      >
                        <ComponentIcon className="size-4 text-muted-foreground" />
                        <span>{item.title}</span>
                        {item.badge ? (
                          <Badge
                            variant="secondary"
                            disableMotion
                            className="ml-auto h-4 px-1.5 font-mono text-[10px]"
                          >
                            {item.badge}
                          </Badge>
                        ) : null}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                  <CommandSeparator />
                  <CommandGroup heading="Theme">
                    <CommandItem
                      value="light mode theme"
                      onSelect={() => runCommand(() => setTheme("light"))}
                    >
                      <SunIcon className="size-4 text-muted-foreground" />
                      <span>Light Mode</span>
                      <CommandShortcut>Theme</CommandShortcut>
                    </CommandItem>
                    <CommandItem
                      value="dark mode theme"
                      onSelect={() => runCommand(() => setTheme("dark"))}
                    >
                      <MoonIcon className="size-4 text-muted-foreground" />
                      <span>Dark Mode</span>
                      <CommandShortcut>Theme</CommandShortcut>
                    </CommandItem>
                    <CommandItem
                      value="system mode theme auto"
                      onSelect={() => runCommand(() => setTheme("system"))}
                    >
                      <MonitorIcon className="size-4 text-muted-foreground" />
                      <span>System</span>
                      <CommandShortcut>Theme</CommandShortcut>
                    </CommandItem>
                  </CommandGroup>
                </CommandList>
              </Command>
            </CommandDialog>

            {/* Release Status HoverCard — unified h-8 height matching Search & ThemeToggle */}
            <div className="hidden lg:block">
              <HoverCard>
                <HoverCardTrigger
                  render={
                    <Button
                      variant="secondary"
                      size="sm"
                      className="h-8 gap-1.5 px-3 font-mono text-xs"
                    >
                      <LayersIcon className="size-3.5" />
                      {COMPONENT_SLUGS.length} Components
                    </Button>
                  }
                />
                <HoverCardContent side="bottom" align="end" className="w-64">
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-foreground">
                        Velvet UI Roadmap
                      </span>
                      <Badge variant="outline" disableMotion className="font-mono text-[10px]">
                        Phase 1 &amp; 2
                      </Badge>
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      13 core micro-interaction components and 12 Liquid Glass
                      overlays are live and ready to install.
                    </p>
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                        <span>Overall progress</span>
                        <span className="font-mono text-foreground">50%</span>
                      </div>
                      <Progress value={50} className="gap-0" />
                    </div>
                  </div>
                </HoverCardContent>
              </HoverCard>
            </div>

            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Docs Frame: Persistent Left Sidebar + Content */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-1">
        {/* Desktop Sticky Left Sidebar */}
        <div className="hidden w-60 shrink-0 border-r border-border/60 md:block lg:w-64">
          <div className="sticky top-16 h-[calc(100vh-4rem)] px-4 pt-6">
            <DocsSidebar />
          </div>
        </div>

        {/* Page Content */}
        <main className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-10 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  )
}
