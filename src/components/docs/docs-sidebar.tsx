"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { SearchIcon, XIcon } from "lucide-react"
import { motion } from "motion/react"

import { DOCS_NAV_GROUPS } from "@/data/docs-nav"
import { velvetSprings } from "@/lib/motion"
import { cn } from "@/lib/utils"

export interface DocsSidebarProps {
  onNavigate?: () => void
  className?: string
}

export function DocsSidebar({ onNavigate, className }: DocsSidebarProps) {
  const pathname = usePathname()
  const [query, setQuery] = React.useState("")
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

  return (
    <aside
      aria-label="Documentation navigation"
      className={cn("flex h-full flex-col gap-4", className)}
    >
      {/* Quick Filter */}
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter components..."
          aria-label="Filter components"
          className="h-8 w-full rounded-lg border border-border/80 bg-muted/40 pr-7 pl-8 text-xs text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:bg-background"
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear filter"
            className="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <XIcon className="size-3.5" />
          </button>
        ) : null}
      </div>

      {/* Nav Groups */}
      <nav className="flex flex-1 flex-col gap-6 overflow-y-auto pr-1 pb-8">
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
                  <span className="font-mono text-[10px] text-muted-foreground/70">
                    {group.items.length}
                  </span>
                ) : null}
              </div>

              <ul className="flex flex-col gap-0.5">
                {group.items.map((item) => {
                  const isActive = pathname === item.href
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        className={cn(
                          "relative flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] transition-colors",
                          isActive
                            ? "font-medium text-foreground"
                            : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                        )}
                      >
                        {isActive ? (
                          <motion.span
                            layoutId="docs-sidebar-active"
                            transition={velvetSprings.snappy}
                            className="absolute inset-0 rounded-lg bg-muted/85 ring-1 ring-border/70"
                          />
                        ) : null}
                        <span className="relative z-10">{item.title}</span>
                        {item.badge ? (
                          <span className="relative z-10 rounded-full bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] text-foreground">
                            {item.badge}
                          </span>
                        ) : null}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))
        )}
      </nav>
    </aside>
  )
}
