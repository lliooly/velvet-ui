"use client"

import * as React from "react"
import Link from "next/link"

import { useSiteTranslations } from "@/data/site-i18n"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

export interface DirectoryItem {
  slug: string
  title: string
  badge?: string
  description: string
  spring: string
  phase: 1 | 2 | 3 | 4 | 5
}

export function ComponentDirectory({ items }: { items: DirectoryItem[] }) {
  const tTabs = useSiteTranslations("home.tabs")
  const [phase, setPhase] = React.useState<"all" | "1" | "2" | "3" | "4" | "5">(
    "all"
  )

  const filtered = React.useMemo(() => {
    if (phase === "all") return items
    return items.filter((item) => String(item.phase) === phase)
  }, [items, phase])

  return (
    <div className="flex flex-col gap-5">
      <Tabs
        value={phase}
        onValueChange={(value) =>
          setPhase(value as "all" | "1" | "2" | "3" | "4" | "5")
        }
      >
        <TabsList className="no-scrollbar h-9 max-w-full overflow-x-auto">
          <TabsTrigger value="all" className="px-3 text-xs">
            {tTabs("all")}
          </TabsTrigger>
          <TabsTrigger value="1" className="px-3 text-xs">
            {tTabs("core")}
          </TabsTrigger>
          <TabsTrigger value="2" className="px-3 text-xs">
            {tTabs("overlays")}
          </TabsTrigger>
          <TabsTrigger value="3" className="px-3 text-xs">
            {tTabs("layout")}
          </TabsTrigger>
          <TabsTrigger value="4" className="px-3 text-xs">
            {tTabs("data")}
          </TabsTrigger>
          <TabsTrigger value="5" className="px-3 text-xs">
            {tTabs("ai")}
          </TabsTrigger>
        </TabsList>
      </Tabs>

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
    </div>
  )
}
