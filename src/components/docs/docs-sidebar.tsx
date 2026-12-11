"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { SearchIcon, XIcon } from "lucide-react"
import { LayoutGroup, motion } from "motion/react"

import { DOCS_NAV_GROUPS } from "@/data/docs-nav"
import { useVelvetMotion, useVelvetSpring } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export interface DocsSidebarProps {
  onNavigate?: () => void
  className?: string
}

export function DocsSidebar({ onNavigate, className }: DocsSidebarProps) {
  const pathname = usePathname()
  const sidebarId = React.useId()
  const { disabled: globalDisabled } = useVelvetMotion()
  const gentle = useVelvetSpring("gentle")
  const [query, setQuery] = React.useState("")
  const [hoveredHref, setHoveredHref] = React.useState<string | null>(null)
  const normalized = query.trim().toLowerCase()

  const filteredGroups = React.useMemo(() => {
    if (!normalized) return DOCS_NAV_GROUPS
    return DOCS_NAV_GROUPS.map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        item.title.toLowerCase().includes(normalized)
      ),
    })).filter((group) => group.items.length > 0)
  }, [normalized])

  const highlightedHref = hoveredHref ?? pathname

  return (
    <aside
      aria-label="Documentation navigation"
      className={cn("flex h-full flex-col gap-4", className)}
    >
      {/* Quick Filter using Velvet Input */}
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 z-10 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter components..."
          aria-label="Filter components"
          className="h-8 pr-8 pl-8 text-xs md:text-xs"
        />
        {query ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => setQuery("")}
            aria-label="Clear filter"
            className="absolute top-1/2 right-1 z-10 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <XIcon className="size-3" />
          </Button>
        ) : null}
      </div>

      {/* Nav Groups — Combobox-style pointer-following Liquid Glass highlight pill */}
      <LayoutGroup id={sidebarId}>
        <motion.nav
          layoutScroll
          onPointerLeave={() => setHoveredHref(null)}
          className="flex flex-1 flex-col gap-6 overflow-y-auto pr-1 pb-8"
        >
          {filteredGroups.length === 0 ? (
            <p className="px-2 text-xs text-muted-foreground">
              No matching pages.
            </p>
          ) : (
            filteredGroups.map((group) => (
              <div key={group.title} className="flex flex-col gap-1">
                <div className="flex items-center justify-between px-2.5 pb-1">
                  <h4 className="text-[11px] font-semibold tracking-wider text-muted-foreground/80 uppercase">
                    {group.title}
                  </h4>
                  {group.title === "Components" ? (
                    <Badge
                      variant="outline"
                      disableMotion
                      className="h-4 px-1.5 font-mono text-[10px] text-muted-foreground"
                    >
                      {group.items.length}
                    </Badge>
                  ) : null}
                </div>

                <ul className="flex flex-col gap-0.5">
                  {group.items.map((item) => {
                    const isActive = pathname === item.href
                    const isHighlighted = highlightedHref === item.href
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={onNavigate}
                          onPointerMove={() => setHoveredHref(item.href)}
                          onFocus={() => setHoveredHref(item.href)}
                          className={cn(
                            "relative flex items-center justify-between rounded-xl px-2.5 py-1.5 text-[13px] transition-colors outline-none",
                            isActive || isHighlighted
                              ? "font-medium text-foreground"
                              : "text-muted-foreground"
                          )}
                        >
                          {isHighlighted ? (
                            <motion.span
                              layoutId={
                                globalDisabled
                                  ? undefined
                                  : `docs-sidebar-pill-${sidebarId}`
                              }
                              style={{ borderRadius: 12 }}
                              transition={
                                globalDisabled ? { duration: 0 } : gentle
                              }
                              className="pointer-events-none absolute inset-0 bg-accent/90 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.16)] ring-1 ring-border/70"
                            />
                          ) : null}
                          <span className="relative z-10">{item.title}</span>
                          {item.badge ? (
                            <Badge
                              variant="secondary"
                              disableMotion
                              className="relative z-10 h-4 px-1.5 font-mono text-[10px]"
                            >
                              {item.badge}
                            </Badge>
                          ) : null}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))
          )}
        </motion.nav>
      </LayoutGroup>
    </aside>
  )
}
