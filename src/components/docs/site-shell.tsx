"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { MenuIcon, SparklesIcon, XIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { velvetSprings } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { DocsSidebar } from "@/components/docs/docs-sidebar"
import { ThemeToggle } from "@/components/playground/theme-toggle"
import { Button } from "@/components/ui/button"

const HEADER_LINKS = [
  { label: "Docs", href: "/docs/installation", matchPrefix: "/docs/installation" },
  { label: "Components", href: "/docs/components/button", matchPrefix: "/docs/components" },
  { label: "Motion", href: "/docs/motion", matchPrefix: "/docs/motion" },
  { label: "Lab", href: "/docs/playground", matchPrefix: "/docs/playground" },
] as const

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [openPath, setOpenPath] = React.useState<string | null>(null)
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

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Top Header */}
      <header className="sticky top-0 z-40 border-b border-border/80 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            {/* Mobile menu trigger */}
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden"
            >
              {mobileOpen ? <XIcon /> : <MenuIcon />}
            </Button>

            {/* Brand */}
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <SparklesIcon className="size-3.5" />
              </span>
              <span className="text-sm font-semibold tracking-tight">
                Velvet UI
              </span>
              <span className="hidden rounded-full border border-border bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground sm:inline-block">
                base-luma × Motion
              </span>
            </Link>

            {/* Top Nav Links */}
            <nav
              aria-label="Primary navigation"
              className="ml-4 hidden items-center gap-1 md:flex"
            >
              {HEADER_LINKS.map((link) => {
                const active = pathname.startsWith(link.matchPrefix)
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors",
                      active
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {link.label}
                  </Link>
                )
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden font-mono text-xs text-muted-foreground lg:inline">
              Phase 1 · 13 Components
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {mobileOpen ? (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 top-14 z-30 bg-background/60 backdrop-blur-xs md:hidden"
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={velvetSprings.velvet}
              className="fixed top-14 bottom-0 left-0 z-40 w-72 border-r border-border bg-background p-4 shadow-xl md:hidden"
            >
              <DocsSidebar onNavigate={() => setMobileOpen(false)} />
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>

      {/* Main Docs Frame: Persistent Left Sidebar + Content */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-1">
        {/* Desktop Sticky Left Sidebar */}
        <div className="hidden w-60 shrink-0 border-r border-border/70 md:block lg:w-64">
          <div className="sticky top-14 h-[calc(100vh-3.5rem)] px-4 pt-6">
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
