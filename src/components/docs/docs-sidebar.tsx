"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { SearchIcon, XIcon } from "lucide-react"

import { DOCS_NAV_GROUPS } from "@/data/docs-nav"
import { useSiteTranslations } from "@/data/site-i18n"
import { cn } from "@/lib/utils"
import { VelvetBrandLink } from "@/components/docs/velvet-logo-easter-egg"
import { Badge } from "@/components/ui/badge"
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
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const MOBILE_PRIMARY_LINKS = [
  { key: "home", href: "/" },
  { key: "docs", href: "/docs/introduction" },
  { key: "components", href: "/docs/components" },
  { key: "create", href: "/create" },
] as const

function isMobilePrimaryActive(
  key: (typeof MOBILE_PRIMARY_LINKS)[number]["key"],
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

export function DocsSidebar() {
  const pathname = usePathname()
  const { isMobile, setOpenMobile } = useSidebar()
  const tNav = useSiteTranslations("nav")
  const [query, setQuery] = React.useState("")
  const normalized = query.trim().toLowerCase()

  const filteredGroups = React.useMemo(() => {
    const localized = DOCS_NAV_GROUPS.map((group) => ({
      ...group,
      displayTitle: tNav(`groups.${group.groupKey}`),
      items: group.items.map((item) => ({
        ...item,
        displayTitle: item.navKey
          ? tNav(`items.${item.navKey}`)
          : item.title,
      })),
    }))

    if (!normalized) return localized

    return localized
      .map((group) => ({
        ...group,
        items: group.items.filter(
          (item) =>
            item.title.toLowerCase().includes(normalized) ||
            item.displayTitle.toLowerCase().includes(normalized) ||
            Boolean(item.badge?.toLowerCase().includes(normalized))
        ),
      }))
      .filter((group) => group.items.length > 0)
  }, [normalized, tNav])

  const handleNavigate = React.useCallback(() => {
    if (isMobile) {
      setOpenMobile(false)
    }
  }, [isMobile, setOpenMobile])

  return (
    <Sidebar
      variant="floating"
      collapsible="offcanvas"
      className="top-14 bottom-0 z-20 h-[calc(100svh-3.5rem)] pt-1.5"
    >
      <SidebarHeader className="gap-2.5 px-3 pt-3 pb-2">
        {isMobile ? (
          <div className="flex flex-col gap-2.5 pb-1">
            <div className="flex items-center justify-between gap-2 pl-1">
              <VelvetBrandLink onNavigate={handleNavigate} />
            </div>
            <nav
              aria-label="Primary navigation"
              className="grid grid-cols-2 gap-1.5"
            >
              {MOBILE_PRIMARY_LINKS.map((item) => {
                const active = isMobilePrimaryActive(item.key, pathname)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={handleNavigate}
                    className={cn(
                      "flex h-8 items-center justify-center rounded-xl border px-2.5 text-xs font-medium transition-colors",
                      active
                        ? "border-sidebar-border bg-sidebar-accent text-sidebar-accent-foreground"
                        : "border-transparent bg-sidebar-accent/40 text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {tNav(`top.${item.key}`)}
                  </Link>
                )
              })}
            </nav>
          </div>
        ) : null}

        <div className="flex items-center justify-between gap-1.5">
          <InputGroup className="h-8 min-w-0 flex-1">
            <InputGroupAddon>
              <SearchIcon className="size-3.5" />
            </InputGroupAddon>
            <InputGroupInput
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tNav("filterPlaceholder")}
              aria-label={tNav("filterAria")}
              className="text-xs md:text-xs"
            />
            {query ? (
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  size="icon-xs"
                  onClick={() => setQuery("")}
                  aria-label={tNav("clearFilter")}
                >
                  <XIcon className="size-3" />
                </InputGroupButton>
              </InputGroupAddon>
            ) : null}
          </InputGroup>

          <Tooltip>
            <TooltipTrigger
              render={
                <SidebarTrigger
                  aria-label={tNav("top.collapseSidebar")}
                  className="shrink-0 text-muted-foreground hover:text-foreground"
                />
              }
            />
            <TooltipContent side="right">
              {tNav("top.collapseSidebar")}
            </TooltipContent>
          </Tooltip>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-1.5 pb-6">
        {filteredGroups.length === 0 ? (
          <div className="p-3">
            <Empty className="gap-2 p-6">
              <EmptyHeader>
                <EmptyTitle className="text-sm">
                  {tNav("noMatchesTitle")}
                </EmptyTitle>
                <EmptyDescription className="text-xs">
                  {tNav("noMatchesDescription")}
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          </div>
        ) : (
          filteredGroups.map((group) => (
            <SidebarGroup key={group.groupKey} className="px-1.5 py-1.5">
              <SidebarGroupLabel className="px-2.5 text-[11px] font-semibold tracking-wider text-muted-foreground/80 uppercase">
                {group.displayTitle}
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map((item) => {
                    const isActive = pathname === item.href
                    return (
                      <SidebarMenuItem key={item.href}>
                        <SidebarMenuButton
                          size="sm"
                          isActive={isActive}
                          render={
                            <Link href={item.href} onClick={handleNavigate} />
                          }
                          className="h-8 rounded-[11px] px-2.5 text-[13px] text-muted-foreground data-active:text-foreground"
                        >
                          <span className="truncate">{item.displayTitle}</span>
                        </SidebarMenuButton>
                        {item.badge ? (
                          <SidebarMenuBadge className="right-2">
                            <Badge
                              variant="outline"
                              disableMotion
                              className="h-4 px-1.5 font-mono text-[9.5px] text-muted-foreground"
                            >
                              {item.badge === "Legacy"
                                ? tNav("legacy")
                                : item.badge}
                            </Badge>
                          </SidebarMenuBadge>
                        ) : null}
                      </SidebarMenuItem>
                    )
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))
        )}
      </SidebarContent>
    </Sidebar>
  )
}
