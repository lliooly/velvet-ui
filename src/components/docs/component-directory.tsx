"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRightIcon, SearchIcon, XIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

export interface DirectoryItem {
  slug: string
  title: string
  description: string
  spring: string
  phase: 1 | 2
}

export function ComponentDirectory({ items }: { items: DirectoryItem[] }) {
  const [query, setQuery] = React.useState("")
  const [phase, setPhase] = React.useState<"all" | "1" | "2">("all")

  const normalized = query.trim().toLowerCase()

  const filtered = React.useMemo(() => {
    return items.filter((item) => {
      if (phase !== "all" && String(item.phase) !== phase) return false
      if (!normalized) return true
      return (
        item.title.toLowerCase().includes(normalized) ||
        item.description.toLowerCase().includes(normalized) ||
        item.spring.toLowerCase().includes(normalized)
      )
    })
  }, [items, phase, normalized])

  const phase1Count = items.filter((i) => i.phase === 1).length
  const phase2Count = items.filter((i) => i.phase === 2).length

  return (
    <div className="flex flex-col gap-4">
      {/* Filter Toolbar using Velvet ToggleGroup + InputGroup */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <ToggleGroup
          value={[phase]}
          onValueChange={(values) => {
            if (values.length > 0) {
              setPhase(values[0] as "all" | "1" | "2")
            }
          }}
          variant="outline"
          size="sm"
          spacing={0}
          aria-label="Filter components by phase"
        >
          <ToggleGroupItem value="all" className="h-8 px-3 text-xs">
            All ({items.length})
          </ToggleGroupItem>
          <ToggleGroupItem value="1" className="h-8 px-3 text-xs">
            Core ({phase1Count})
          </ToggleGroupItem>
          <ToggleGroupItem value="2" className="h-8 px-3 text-xs">
            Overlays ({phase2Count})
          </ToggleGroupItem>
        </ToggleGroup>

        <div className="relative sm:w-64">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 z-10 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 25 components..."
            aria-label="Search components"
            className="h-8 pr-8 pl-8 text-xs md:text-xs"
          />
          {query ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-1 z-10 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <XIcon className="size-3" />
            </Button>
          ) : null}
        </div>
      </div>

      {/* Directory Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-3xl border border-dashed border-border bg-muted/20 px-6 py-12 text-center">
          <p className="text-sm font-medium text-foreground">
            No matching components
          </p>
          <p className="text-xs text-muted-foreground">
            Try clearing your search or switching the phase filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((doc) => (
            <Link
              key={doc.slug}
              href={`/docs/components/${doc.slug}`}
              className="group flex flex-col justify-between gap-3 rounded-3xl border border-border/80 bg-card/85 p-4 backdrop-blur-sm transition-[border-color,background-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-foreground/20 hover:bg-muted/35 hover:shadow-sm"
            >
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-foreground">
                    {doc.title}
                  </span>
                  <div className="flex items-center gap-1">
                    {doc.phase === 2 ? (
                      <Badge
                        variant="secondary"
                        disableMotion
                        className="h-4 px-1.5 font-mono text-[9.5px]"
                      >
                        New
                      </Badge>
                    ) : null}
                    <Badge
                      variant="outline"
                      disableMotion
                      className="h-4 px-1.5 font-mono text-[9.5px] text-muted-foreground"
                    >
                      {doc.spring}
                    </Badge>
                  </div>
                </div>
                <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                  {doc.description}
                </p>
              </div>

              <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors group-hover:text-foreground">
                View docs
                <ArrowRightIcon className="size-3 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
