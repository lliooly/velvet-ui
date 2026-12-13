"use client"

import * as React from "react"
import {
  ActivityIcon,
  CheckCircle2Icon,
  CreditCardIcon,
  FolderKanbanIcon,
  GitBranchIcon,
  GlobeIcon,
  HomeIcon,
  LayersIcon,
  PlusIcon,
  RocketIcon,
  SearchIcon,
  SettingsIcon,
  UsersIcon,
} from "lucide-react"

import { Avatar, AvatarBadge, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"
import { Switch } from "@/components/ui/switch"

const PLATFORM_ITEMS = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: HomeIcon,
    badge: null,
    subtitle: "Real-time traffic, deployments, and edge cluster health.",
  },
  {
    id: "projects",
    label: "Projects",
    icon: FolderKanbanIcon,
    badge: "4",
    subtitle:
      "Connected Git repositories, branches, and production environments.",
  },
  {
    id: "deployments",
    label: "Deployments",
    icon: RocketIcon,
    badge: "Live",
    subtitle:
      "Recent atomic releases, build durations, and instant rollbacks.",
  },
  {
    id: "analytics",
    label: "Analytics",
    icon: ActivityIcon,
    badge: null,
    subtitle:
      "Regional latency breakdown, cache efficiency, and request volume.",
  },
] as const

const ORG_ITEMS = [
  {
    id: "team",
    label: "Team",
    icon: UsersIcon,
    badge: "4",
    subtitle: "Workspace members, roles, and active engineering seats.",
  },
  {
    id: "billing",
    label: "Billing",
    icon: CreditCardIcon,
    badge: null,
    subtitle: "Pro Team subscription, current usage, and monthly invoices.",
  },
  {
    id: "settings",
    label: "Settings",
    icon: SettingsIcon,
    badge: null,
    subtitle:
      "Deployment automation, webhook endpoints, and security controls.",
  },
] as const

const DEMO_DEPLOYMENTS = [
  {
    id: "dpl_98f2",
    service: "api-gateway",
    branch: "main",
    commit: "4c9a18e",
    region: "us-east-1",
    duration: "42s",
    status: "Ready",
    time: "4m ago",
  },
  {
    id: "dpl_98e9",
    service: "web-console",
    branch: "feat/billing",
    commit: "9b1e02f",
    region: "eu-west-1",
    duration: "58s",
    status: "Ready",
    time: "19m ago",
  },
  {
    id: "dpl_98d4",
    service: "worker-events",
    branch: "main",
    commit: "e7d120a",
    region: "ap-east-1",
    duration: "31s",
    status: "Ready",
    time: "1h ago",
  },
  {
    id: "dpl_98c1",
    service: "auth-service",
    branch: "fix/sso-ttl",
    commit: "12a8fb3",
    region: "us-west-2",
    duration: "49s",
    status: "Ready",
    time: "3h ago",
  },
]

const DEMO_REGIONS = [
  { name: "US East (Virginia)", latency: "24 ms", load: 74 },
  { name: "EU West (Frankfurt)", latency: "36 ms", load: 58 },
  { name: "Asia Pacific (Tokyo)", latency: "41 ms", load: 46 },
]

const DEMO_PROJECTS = [
  {
    name: "acme-web",
    repo: "acme/web-console",
    branch: "main",
    requests: "1.4M/day",
    uptime: "99.99%",
  },
  {
    name: "billing-api",
    repo: "acme/billing-service",
    branch: "main",
    requests: "620K/day",
    uptime: "99.98%",
  },
  {
    name: "edge-router",
    repo: "acme/edge-proxy",
    branch: "release/v3",
    requests: "4.1M/day",
    uptime: "100%",
  },
  {
    name: "docs-portal",
    repo: "acme/developer-docs",
    branch: "main",
    requests: "185K/day",
    uptime: "99.99%",
  },
]

const DEMO_TEAM = [
  {
    initials: "AL",
    name: "Alex Lin",
    role: "Principal Engineer",
    email: "alex@acme.cloud",
    online: true,
  },
  {
    initials: "MR",
    name: "Maya Rivera",
    role: "Product Lead",
    email: "maya@acme.cloud",
    online: true,
  },
  {
    initials: "DK",
    name: "Daniel Kim",
    role: "Infrastructure",
    email: "daniel@acme.cloud",
    online: false,
  },
  {
    initials: "SC",
    name: "Sofia Chen",
    role: "Design Systems",
    email: "sofia@acme.cloud",
    online: true,
  },
]

function SidebarToggleAction() {
  const { open, toggleSidebar } = useSidebar()

  return (
    <Button size="xs" variant="outline" onClick={toggleSidebar}>
      {open ? "Collapse" : "Expand"}
    </Button>
  )
}

export function SidebarDemo() {
  const [active, setActive] = React.useState("dashboard")
  const [autoDeploy, setAutoDeploy] = React.useState(true)

  const allItems = [...PLATFORM_ITEMS, ...ORG_ITEMS]
  const currentItem = allItems.find((i) => i.id === active) ?? PLATFORM_ITEMS[0]

  return (
    <SidebarProvider
      defaultOpen
      className="relative h-[600px] min-h-0 w-full overflow-hidden bg-muted/25"
      style={{ "--sidebar-width": "15.5rem" } as React.CSSProperties}
    >
      <Sidebar
        variant="floating"
        collapsible="icon"
        className="absolute inset-y-0 h-full"
      >
        <SidebarHeader className="gap-2 p-2.5">
          <div className="flex h-9 items-center justify-between px-1 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
            <div className="flex items-center gap-2 overflow-hidden group-data-[collapsible=icon]:hidden">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <LayersIcon className="size-3.5" />
              </span>
              <span className="truncate text-sm font-semibold text-foreground">
                Acme Cloud
              </span>
            </div>
            <SidebarTrigger aria-label="Toggle sidebar preview" />
          </div>

          <div className="px-0.5 group-data-[collapsible=icon]:hidden">
            <InputGroup className="h-8">
              <InputGroupAddon>
                <SearchIcon className="size-3.5" />
              </InputGroupAddon>
              <InputGroupInput
                placeholder="Jump to..."
                className="text-xs md:text-xs"
              />
            </InputGroup>
          </div>
        </SidebarHeader>

        <SidebarContent className="gap-0">
          <SidebarGroup className="py-1.5">
            <SidebarGroupLabel className="px-2.5 text-[11px] font-semibold tracking-wider text-muted-foreground/80 uppercase">
              Platform
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {PLATFORM_ITEMS.map((item) => {
                  const Icon = item.icon
                  return (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        isActive={active === item.id}
                        tooltip={item.label}
                        onClick={() => setActive(item.id)}
                      >
                        <Icon className="size-4 shrink-0" />
                        <span className="group-data-[collapsible=icon]:hidden">
                          {item.label}
                        </span>
                      </SidebarMenuButton>
                      {item.badge ? (
                        <SidebarMenuBadge>{item.badge}</SidebarMenuBadge>
                      ) : null}
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarGroup className="py-1.5">
            <SidebarGroupLabel className="px-2.5 text-[11px] font-semibold tracking-wider text-muted-foreground/80 uppercase">
              Organization
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {ORG_ITEMS.map((item) => {
                  const Icon = item.icon
                  return (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        isActive={active === item.id}
                        tooltip={item.label}
                        onClick={() => setActive(item.id)}
                      >
                        <Icon className="size-4 shrink-0" />
                        <span className="group-data-[collapsible=icon]:hidden">
                          {item.label}
                        </span>
                      </SidebarMenuButton>
                      {item.badge ? (
                        <SidebarMenuBadge>{item.badge}</SidebarMenuBadge>
                      ) : null}
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="border-t border-sidebar-border/70 p-2.5">
          <div className="flex items-center gap-2.5 px-1 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
            <Avatar size="sm" disableMotion>
              <AvatarFallback className="text-[10px]">AL</AvatarFallback>
              <AvatarBadge className="bg-emerald-500" />
            </Avatar>
            <div className="flex min-w-0 flex-1 flex-col group-data-[collapsible=icon]:hidden">
              <span className="truncate text-xs font-medium text-foreground">
                Alex Lin
              </span>
              <span className="truncate text-[10.5px] text-muted-foreground">
                Pro Team · 4 seats
              </span>
            </div>
          </div>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="m-2 min-h-0 overflow-hidden rounded-3xl border border-border/75 bg-background/95 md:ml-0">
        <div className="flex items-center justify-between gap-3 border-b border-border/70 px-5 py-3.5">
          <div className="min-w-0">
            <h4 className="text-base font-semibold tracking-tight text-foreground">
              {currentItem.label}
            </h4>
            <p className="truncate text-xs text-muted-foreground">
              {currentItem.subtitle}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <SidebarToggleAction />
            <Button size="xs">
              <PlusIcon data-icon="inline-start" />
              Deploy
            </Button>
          </div>
        </div>

        <ScrollArea className="min-h-0 flex-1">
          <div className="flex flex-col gap-4 p-5">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <div className="rounded-[9px] border border-border/70 bg-card/70 p-3.5">
                <div className="text-[11px] text-muted-foreground">
                  Requests (24h)
                </div>
                <div className="mt-1 font-mono text-base font-semibold text-foreground">
                  2.48M
                </div>
                <div className="mt-0.5 text-[11px] text-emerald-600 dark:text-emerald-400">
                  +14.2% vs 7d
                </div>
              </div>
              <div className="rounded-[9px] border border-border/70 bg-card/70 p-3.5">
                <div className="text-[11px] text-muted-foreground">
                  P95 Latency
                </div>
                <div className="mt-1 font-mono text-base font-semibold text-foreground">
                  38 ms
                </div>
                <div className="mt-0.5 text-[11px] text-muted-foreground">
                  24 edge regions
                </div>
              </div>
              <div className="rounded-[9px] border border-border/70 bg-card/70 p-3.5">
                <div className="text-[11px] text-muted-foreground">
                  Error Rate
                </div>
                <div className="mt-1 font-mono text-base font-semibold text-foreground">
                  0.02%
                </div>
                <div className="mt-0.5 text-[11px] text-emerald-600 dark:text-emerald-400">
                  Within SLA
                </div>
              </div>
              <div className="rounded-[9px] border border-border/70 bg-card/70 p-3.5">
                <div className="text-[11px] text-muted-foreground">
                  Availability
                </div>
                <div className="mt-1 font-mono text-base font-semibold text-foreground">
                  99.98%
                </div>
                <div className="mt-0.5 text-[11px] text-muted-foreground">
                  0 incidents
                </div>
              </div>
            </div>

            {active === "projects" ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {DEMO_PROJECTS.map((proj) => (
                  <div
                    key={proj.name}
                    className="flex flex-col gap-2.5 rounded-[9px] border border-border/70 bg-card/70 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-foreground">
                        {proj.name}
                      </span>
                      <Badge
                        variant="secondary"
                        disableMotion
                        className="font-mono text-[10px]"
                      >
                        {proj.uptime}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <GitBranchIcon className="size-3.5" />
                      <span className="font-mono">{proj.repo}</span>
                      <span>·</span>
                      <span className="font-mono text-foreground">
                        {proj.branch}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Traffic:{" "}
                      <span className="font-mono text-foreground">
                        {proj.requests}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : active === "team" ? (
              <div className="flex flex-col divide-y divide-border/60 rounded-[9px] border border-border/70 bg-card/70">
                {DEMO_TEAM.map((member) => (
                  <div
                    key={member.email}
                    className="flex items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar size="sm" disableMotion>
                        <AvatarFallback className="text-[10px]">
                          {member.initials}
                        </AvatarFallback>
                        {member.online ? (
                          <AvatarBadge className="bg-emerald-500" />
                        ) : null}
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="text-xs font-medium text-foreground">
                          {member.name}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {member.email}
                        </span>
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      disableMotion
                      className="text-[10.5px]"
                    >
                      {member.role}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : active === "settings" || active === "billing" ? (
              <div className="flex flex-col gap-3 rounded-[9px] border border-border/70 bg-card/70 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs font-semibold text-foreground">
                      Automatic Production Deploys
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Trigger zero-downtime builds automatically on merges to
                      main.
                    </span>
                  </div>
                  <Switch
                    checked={autoDeploy}
                    onCheckedChange={setAutoDeploy}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    Current Subscription
                  </span>
                  <span className="font-medium text-foreground">
                    Pro Team · $49/seat
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    Monthly Bandwidth Used
                  </span>
                  <span className="font-mono text-foreground">
                    684 GB / 1 TB
                  </span>
                </div>
                <Progress value={68} className="gap-0" />
              </div>
            ) : (
              <>
                <div className="flex flex-col overflow-hidden rounded-[9px] border border-border/70 bg-card/70">
                  <div className="flex items-center justify-between border-b border-border/60 px-4 py-2.5">
                    <span className="text-xs font-semibold text-foreground">
                      Recent Deployments
                    </span>
                    <Badge
                      variant="secondary"
                      disableMotion
                      className="text-[10px]"
                    >
                      Production
                    </Badge>
                  </div>
                  <div className="divide-y divide-border/60">
                    {DEMO_DEPLOYMENTS.map((dep) => (
                      <div
                        key={dep.id}
                        className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <CheckCircle2Icon className="size-3.5 text-emerald-500" />
                          <span className="font-medium text-foreground">
                            {dep.service}
                          </span>
                          <span className="font-mono text-[11px] text-muted-foreground">
                            {dep.branch} · {dep.commit}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 font-mono text-[11px] text-muted-foreground">
                          <span>{dep.region}</span>
                          <span>{dep.duration}</span>
                          <span className="text-foreground">{dep.time}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-3 rounded-[9px] border border-border/70 bg-card/70 p-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
                      <GlobeIcon className="size-3.5 text-muted-foreground" />
                      Edge Region Load
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      Auto-scaling active
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {DEMO_REGIONS.map((region) => (
                      <div key={region.name} className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="truncate font-medium text-foreground">
                            {region.name}
                          </span>
                          <span className="font-mono text-muted-foreground">
                            {region.latency}
                          </span>
                        </div>
                        <Progress value={region.load} className="gap-0" />
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </ScrollArea>
      </SidebarInset>
    </SidebarProvider>
  )
}
