"use client"

import * as React from "react"
import Link from "next/link"
import { SearchIcon, XIcon } from "lucide-react"

import { useSiteTranslations } from "@/data/site-i18n"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

export interface DirectoryItem {
  slug: string
  title: string
  badge?: string
  description: string
  spring: string
  phase: 1 | 2 | 3 | 4 | 5
}

type PhaseTab = "all" | "1" | "2" | "3" | "4" | "5"

const HASH_TO_PHASE: Record<string, PhaseTab> = {
  "#core": "1",
  "#basic": "1",
  "#overlays": "2",
  "#layout": "3",
  "#data": "4",
  "#ai": "5",
}

export function ComponentDirectory({
  items,
  showSearch = false,
}: {
  items: DirectoryItem[]
  showSearch?: boolean
}) {
  const tTabs = useSiteTranslations("home.tabs")
  const tPage = useSiteTranslations("componentsPage")
  const [phase, setPhase] = React.useState<PhaseTab>("all")
  const [query, setQuery] = React.useState("")

  // Sync optional hash deep-link (e.g. /docs/components#ai) on mount
  React.useEffect(() => {
    const syncFromHash = () => {
      const mapped = HASH_TO_PHASE[window.location.hash.toLowerCase()]
      if (mapped) setPhase(mapped)
    }
    syncFromHash()
    window.addEventListener("hashchange", syncFromHash)
    return () => window.removeEventListener("hashchange", syncFromHash)
  }, [])

  const counts = React.useMemo(() => {
    const map: Record<PhaseTab, number> = {
      all: items.length,
      "1": 0,
      "2": 0,
      "3": 0,
      "4": 0,
      "5": 0,
    }
    for (const item of items) {
      map[String(item.phase) as Exclude<PhaseTab, "all">] += 1
    }
    return map
  }, [items])

  const normalized = query.trim().toLowerCase()

  const filtered = React.useMemo(() => {
    return items.filter((item) => {
      if (phase !== "all" && String(item.phase) !== phase) return false
      if (!normalized) return true
      return (
        item.title.toLowerCase().includes(normalized) ||
        item.slug.toLowerCase().includes(normalized) ||
        item.description.toLowerCase().includes(normalized)
      )
    })
  }, [items, phase, normalized])

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          value={phase}
          onValueChange={(value) => setPhase(value as PhaseTab)}
        >
          <TabsList className="no-scrollbar h-9 max-w-full overflow-x-auto">
            <TabsTrigger value="all" className="gap-1.5 px-3 text-xs">
              <span>{tTabs("all")}</span>
              <span className="font-mono text-[10.5px] opacity-65 tabular-nums">
                {counts.all}
              </span>
            </TabsTrigger>
            <TabsTrigger value="1" className="gap-1.5 px-3 text-xs">
              <span>{tTabs("core")}</span>
              <span className="font-mono text-[10.5px] opacity-65 tabular-nums">
                {counts["1"]}
              </span>
            </TabsTrigger>
            <TabsTrigger value="2" className="gap-1.5 px-3 text-xs">
              <span>{tTabs("overlays")}</span>
              <span className="font-mono text-[10.5px] opacity-65 tabular-nums">
                {counts["2"]}
              </span>
            </TabsTrigger>
            <TabsTrigger value="3" className="gap-1.5 px-3 text-xs">
              <span>{tTabs("layout")}</span>
              <span className="font-mono text-[10.5px] opacity-65 tabular-nums">
                {counts["3"]}
              </span>
            </TabsTrigger>
            <TabsTrigger value="4" className="gap-1.5 px-3 text-xs">
              <span>{tTabs("data")}</span>
              <span className="font-mono text-[10.5px] opacity-65 tabular-nums">
                {counts["4"]}
              </span>
            </TabsTrigger>
            <TabsTrigger value="5" className="gap-1.5 px-3 text-xs">
              <span>{tTabs("ai")}</span>
              <span className="font-mono text-[10.5px] opacity-65 tabular-nums">
                {counts["5"]}
              </span>
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {showSearch ? (
          <InputGroup className="h-9 w-full sm:w-60">
            <InputGroupAddon>
              <SearchIcon className="size-3.5" />
            </InputGroupAddon>
            <InputGroupInput
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tPage("searchPlaceholder")}
              aria-label={tPage("searchAria")}
              className="text-xs md:text-xs"
            />
            {query ? (
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  size="icon-xs"
                  onClick={() => setQuery("")}
                  aria-label={tPage("clearSearch")}
                >
                  <XIcon className="size-3" />
                </InputGroupButton>
              </InputGroupAddon>
            ) : null}
          </InputGroup>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <Empty className="rounded-3xl border border-border/70 bg-card/40 py-14">
          <EmptyHeader>
            <EmptyTitle className="text-sm">{tPage("emptyTitle")}</EmptyTitle>
            <EmptyDescription className="text-xs">
              {tPage("emptyDescription")}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((doc) => (
            <Link
              key={doc.slug}
              href={`/docs/components/${doc.slug}`}
              className="block rounded-3xl outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
            >
              <Card
                interactive
                size="sm"
                className="h-full rounded-3xl bg-card/65 shadow-none"
              >
                <CardHeader className="gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-sm">{doc.title}</CardTitle>
                    {doc.badge ? (
                      <Badge
                        variant="outline"
                        disableMotion
                        className="h-4 px-1.5 font-mono text-[9.5px] text-muted-foreground"
                      >
                        {doc.badge}
                      </Badge>
                    ) : null}
                  </div>
                  <CardDescription className="line-clamp-2 text-xs leading-relaxed">
                    {doc.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
