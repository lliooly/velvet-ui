"use client"

import * as React from "react"
import {
  ActivityIcon,
  CheckCircle2Icon,
  ChevronsUpDownIcon,
  CreditCardIcon,
  FolderKanbanIcon,
  GitBranchIcon,
  GlobeIcon,
  HomeIcon,
  LayersIcon,
  PanelLeftIcon,
  PlusIcon,
  RocketIcon,
  SearchIcon,
  SettingsIcon,
  SparklesIcon,
  UsersIcon,
  Wand2Icon,
} from "lucide-react"
import { motion } from "motion/react"

import { useVelvetSpring } from "@/lib/motion"
import type { ComponentSlug } from "@/data/docs-nav"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { AspectRatio } from "@/components/ui/aspect-ratio"
import { Avatar, AvatarBadge, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
} from "@/components/ui/menubar"
import {
  Navbar,
  NavbarActions,
  NavbarBrand,
  NavbarContent,
  NavbarLink,
  NavbarNav,
} from "@/components/ui/navbar"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Progress } from "@/components/ui/progress"
import { ProgressiveBlur } from "@/components/ui/progressive-blur"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import {
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

function TabsPrimaryDemo() {
  return (
    <Tabs defaultValue="overview" className="w-full max-w-md">
      <TabsList className="w-full">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="deployments">Deployments</TabsTrigger>
        <TabsTrigger value="billing">Billing</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">
        <div className="rounded-3xl border border-border/80 bg-card/80 p-4 text-sm text-muted-foreground">
          Production cluster <code className="font-mono text-foreground">us-east-1</code>{" "}
          is healthy with 99.98% uptime over the last 30 days.
        </div>
      </TabsContent>
      <TabsContent value="deployments">
        <div className="rounded-3xl border border-border/80 bg-card/80 p-4 text-sm text-muted-foreground">
          Latest build <code className="font-mono text-foreground">v2.14.0</code>{" "}
          promoted to production 12 minutes ago with zero rollbacks.
        </div>
      </TabsContent>
      <TabsContent value="billing">
        <div className="rounded-3xl border border-border/80 bg-card/80 p-4 text-sm text-muted-foreground">
          Pro Plan active · 12 seats assigned · Next invoice scheduled for May 1.
        </div>
      </TabsContent>
    </Tabs>
  )
}

function TabsLineDemo() {
  return (
    <Tabs defaultValue="design" className="w-full max-w-md">
      <TabsList variant="line">
        <TabsTrigger value="design">Specification</TabsTrigger>
        <TabsTrigger value="code">Implementation</TabsTrigger>
        <TabsTrigger value="review">QA Review</TabsTrigger>
      </TabsList>
      <TabsContent value="design" className="pt-2 text-muted-foreground">
        Approved API contract and component requirements for Q2 release.
      </TabsContent>
      <TabsContent value="code" className="pt-2 text-muted-foreground">
        Pull request #418 passed all unit and integration checks.
      </TabsContent>
      <TabsContent value="review" className="pt-2 text-muted-foreground">
        Ready for staging sign-off from product and design engineering.
      </TabsContent>
    </Tabs>
  )
}

function AccordionPrimaryDemo() {
  return (
    <Accordion defaultValue={["billing"]} className="w-full max-w-md">
      <AccordionItem value="billing">
        <AccordionTrigger>How does seat-based billing work?</AccordionTrigger>
        <AccordionContent>
          You are billed monthly based on active workspace editors. Adding or
          removing team members automatically prorates on your next invoice.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="export">
        <AccordionTrigger>Can we export project and audit data?</AccordionTrigger>
        <AccordionContent>
          Yes. Workspace administrators can export full JSON or CSV snapshots
          of deployments, activity logs, and billing history at any time.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="sso">
        <AccordionTrigger>Do you support SAML SSO and SCIM?</AccordionTrigger>
        <AccordionContent>
          Enterprise workspaces include SAML 2.0 single sign-on, automated user
          provisioning with Okta or Entra ID, and custom audit retention.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}

function CollapsiblePrimaryDemo() {
  const [open, setOpen] = React.useState(true)

  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      className="flex w-full max-w-sm flex-col gap-2.5"
    >
      <div className="flex items-center justify-between gap-3 rounded-3xl border border-border/80 bg-card/80 px-4 py-2.5">
        <span className="text-sm font-medium">Changed files · PR #418</span>
        <CollapsibleTrigger
          render={
            <Button variant="ghost" size="icon-sm" aria-label="Toggle files">
              <ChevronsUpDownIcon />
            </Button>
          }
        />
      </div>
      <div className="rounded-2xl border border-border/70 bg-muted/35 px-4 py-2.5 font-mono text-xs">
        src/server/billing/invoices.ts
      </div>
      <CollapsibleContent className="flex flex-col gap-2">
        <div className="rounded-2xl border border-border/70 bg-muted/35 px-4 py-2.5 font-mono text-xs">
          src/app/api/webhooks/stripe/route.ts
        </div>
        <div className="rounded-2xl border border-border/70 bg-muted/35 px-4 py-2.5 font-mono text-xs">
          src/components/billing/plan-summary.tsx
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}

function NavigationMenuPrimaryDemo() {
  return (
    <div className="flex min-h-40 items-start justify-center pt-2">
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Platform</NavigationMenuTrigger>
            <NavigationMenuContent>
              <div className="grid w-72 gap-1.5">
                <NavigationMenuLink href="#analytics" onClick={(e) => e.preventDefault()}>
                  <span className="font-medium text-foreground">Real-Time Analytics</span>
                  <span className="text-xs text-muted-foreground">
                    Monitor traffic, latency, and error budgets per region.
                  </span>
                </NavigationMenuLink>
                <NavigationMenuLink href="#workflows" onClick={(e) => e.preventDefault()}>
                  <span className="font-medium text-foreground">Release Workflows</span>
                  <span className="text-xs text-muted-foreground">
                    Automated staging previews and canary rollouts.
                  </span>
                </NavigationMenuLink>
              </div>
            </NavigationMenuContent>
          </NavigationMenuItem>

          <NavigationMenuItem>
            <NavigationMenuTrigger>Developers</NavigationMenuTrigger>
            <NavigationMenuContent>
              <div className="grid w-80 grid-cols-2 gap-1.5">
                <NavigationMenuLink href="#api" onClick={(e) => e.preventDefault()}>
                  <span className="font-medium text-foreground">API Reference</span>
                  <span className="text-xs text-muted-foreground">REST &amp; GraphQL specs</span>
                </NavigationMenuLink>
                <NavigationMenuLink href="#sdks" onClick={(e) => e.preventDefault()}>
                  <span className="font-medium text-foreground">Client SDKs</span>
                  <span className="text-xs text-muted-foreground">TypeScript, Go &amp; Python</span>
                </NavigationMenuLink>
                <NavigationMenuLink href="#webhooks" onClick={(e) => e.preventDefault()}>
                  <span className="font-medium text-foreground">Webhooks</span>
                  <span className="text-xs text-muted-foreground">Signed event delivery</span>
                </NavigationMenuLink>
                <NavigationMenuLink href="#status" onClick={(e) => e.preventDefault()}>
                  <span className="font-medium text-foreground">System Status</span>
                  <span className="text-xs text-muted-foreground">99.99% global uptime</span>
                </NavigationMenuLink>
              </div>
            </NavigationMenuContent>
          </NavigationMenuItem>

          <NavigationMenuItem>
            <NavigationMenuLink href="#pricing" onClick={(e) => e.preventDefault()}>
              Pricing
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  )
}

function MenubarPrimaryDemo() {
  const [showMinimap, setShowMinimap] = React.useState(true)
  const [density, setDensity] = React.useState("default")

  return (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>
            New Project <MenubarShortcut>⌘N</MenubarShortcut>
          </MenubarItem>
          <MenubarItem>
            Export Report <MenubarShortcut>⌘E</MenubarShortcut>
          </MenubarItem>
          <MenubarSeparator />
          <MenubarItem variant="destructive">Archive Workspace</MenubarItem>
        </MenubarContent>
      </MenubarMenu>

      <MenubarMenu>
        <MenubarTrigger>View</MenubarTrigger>
        <MenubarContent>
          <MenubarCheckboxItem checked={showMinimap} onCheckedChange={setShowMinimap}>
            Show Activity Feed
          </MenubarCheckboxItem>
          <MenubarSeparator />
          <MenubarRadioGroup value={density} onValueChange={setDensity}>
            <MenubarRadioItem value="compact">Compact Density</MenubarRadioItem>
            <MenubarRadioItem value="default">Default Density</MenubarRadioItem>
            <MenubarRadioItem value="comfortable">Comfortable Density</MenubarRadioItem>
          </MenubarRadioGroup>
        </MenubarContent>
      </MenubarMenu>

      <MenubarMenu>
        <MenubarTrigger>Deploy</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>Deploy to Staging</MenubarItem>
          <MenubarItem>Promote to Production</MenubarItem>
          <MenubarItem>Rollback Previous Build</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  )
}

const DEMO_DEPLOYMENTS = [
  { id: "dpl_98f2", service: "api-gateway", branch: "main", commit: "4c9a18e", region: "us-east-1", duration: "42s", status: "Ready", time: "4m ago" },
  { id: "dpl_98e9", service: "web-console", branch: "feat/billing", commit: "9b1e02f", region: "eu-west-1", duration: "58s", status: "Ready", time: "19m ago" },
  { id: "dpl_98d4", service: "worker-events", branch: "main", commit: "e7d120a", region: "ap-east-1", duration: "31s", status: "Ready", time: "1h ago" },
  { id: "dpl_98c1", service: "auth-service", branch: "fix/sso-ttl", commit: "12a8fb3", region: "us-west-2", duration: "49s", status: "Ready", time: "3h ago" },
]

const DEMO_REGIONS = [
  { name: "US East (Virginia)", latency: "24 ms", load: 74 },
  { name: "EU West (Frankfurt)", latency: "36 ms", load: 58 },
  { name: "Asia Pacific (Tokyo)", latency: "41 ms", load: 46 },
]

const DEMO_PROJECTS = [
  { name: "acme-web", repo: "acme/web-console", branch: "main", requests: "1.4M/day", uptime: "99.99%" },
  { name: "billing-api", repo: "acme/billing-service", branch: "main", requests: "620K/day", uptime: "99.98%" },
  { name: "edge-router", repo: "acme/edge-proxy", branch: "release/v3", requests: "4.1M/day", uptime: "100%" },
  { name: "docs-portal", repo: "acme/developer-docs", branch: "main", requests: "185K/day", uptime: "99.99%" },
]

const DEMO_TEAM = [
  { initials: "AL", name: "Alex Lin", role: "Principal Engineer", email: "alex@acme.cloud", online: true },
  { initials: "MR", name: "Maya Rivera", role: "Product Lead", email: "maya@acme.cloud", online: true },
  { initials: "DK", name: "Daniel Kim", role: "Infrastructure", email: "daniel@acme.cloud", online: false },
  { initials: "SC", name: "Sofia Chen", role: "Design Systems", email: "sofia@acme.cloud", online: true },
]

function SidebarPrimaryDemo() {
  const [active, setActive] = React.useState("dashboard")
  const [collapsed, setCollapsed] = React.useState(false)
  const [autoDeploy, setAutoDeploy] = React.useState(true)

  const platformItems = [
    { id: "dashboard", label: "Dashboard", icon: HomeIcon, badge: null, subtitle: "Real-time traffic, deployments, and edge cluster health." },
    { id: "projects", label: "Projects", icon: FolderKanbanIcon, badge: "4", subtitle: "Connected Git repositories, branches, and production environments." },
    { id: "deployments", label: "Deployments", icon: RocketIcon, badge: "Live", subtitle: "Recent atomic releases, build durations, and instant rollbacks." },
    { id: "analytics", label: "Analytics", icon: ActivityIcon, badge: null, subtitle: "Regional latency breakdown, cache efficiency, and request volume." },
  ]

  const orgItems = [
    { id: "team", label: "Team", icon: UsersIcon, badge: "4", subtitle: "Workspace members, roles, and active engineering seats." },
    { id: "billing", label: "Billing", icon: CreditCardIcon, badge: null, subtitle: "Pro Team subscription, current usage, and monthly invoices." },
    { id: "settings", label: "Settings", icon: SettingsIcon, badge: null, subtitle: "Deployment automation, webhook endpoints, and security controls." },
  ]

  const allItems = [...platformItems, ...orgItems]
  const currentItem = allItems.find((i) => i.id === active) ?? platformItems[0]

  return (
    <SidebarProvider
      open={!collapsed}
      onOpenChange={(next) => setCollapsed(!next)}
      className="min-h-0 w-full"
    >
      <div className="flex h-[600px] w-full gap-3 bg-muted/25 p-3">
        {/* Floating Frosted Sidebar */}
        <div
          className="flex h-full shrink-0 flex-col rounded-[11px] border border-border/80 bg-sidebar/95 p-3 shadow-[0_12px_36px_-14px_rgba(0,0,0,0.16)] backdrop-blur-lg transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ width: collapsed ? 72 : 244 }}
        >
          {/* Brand Header */}
          <div
            className={
              collapsed
                ? "mb-2 flex h-9 items-center justify-center"
                : "mb-2 flex h-9 items-center justify-between px-1.5"
            }
          >
            {!collapsed ? (
              <div className="flex items-center gap-2 overflow-hidden">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <LayersIcon className="size-3.5" />
                </span>
                <span className="truncate text-sm font-semibold text-foreground">
                  Acme Cloud
                </span>
              </div>
            ) : null}
            <Button
              size="icon-sm"
              variant="ghost"
              onClick={() => setCollapsed((c) => !c)}
              aria-label="Toggle sidebar preview"
            >
              <PanelLeftIcon className="size-4" />
            </Button>
          </div>

          {!collapsed ? (
            <div className="mb-2 px-0.5">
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
          ) : null}

          <SidebarContent className="gap-1">
            <SidebarGroup className={collapsed ? "px-0 py-1" : "p-1"}>
              {!collapsed ? (
                <SidebarGroupLabel className="px-2.5 text-[11px] font-semibold tracking-wider text-muted-foreground/80 uppercase">
                  Platform
                </SidebarGroupLabel>
              ) : null}
              <SidebarGroupContent>
                <SidebarMenu className="gap-0.5">
                  {platformItems.map((item) => {
                    const Icon = item.icon
                    return (
                      <SidebarMenuItem key={item.id}>
                        <SidebarMenuButton
                          isActive={active === item.id}
                          onClick={() => setActive(item.id)}
                          className={collapsed ? "mx-auto size-10 justify-center px-0" : ""}
                        >
                          <Icon className="size-4 shrink-0" />
                          {!collapsed ? <span>{item.label}</span> : null}
                        </SidebarMenuButton>
                        {!collapsed && item.badge ? (
                          <SidebarMenuBadge>{item.badge}</SidebarMenuBadge>
                        ) : null}
                      </SidebarMenuItem>
                    )
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup className={collapsed ? "px-0 py-1" : "p-1"}>
              {!collapsed ? (
                <SidebarGroupLabel className="px-2.5 text-[11px] font-semibold tracking-wider text-muted-foreground/80 uppercase">
                  Organization
                </SidebarGroupLabel>
              ) : null}
              <SidebarGroupContent>
                <SidebarMenu className="gap-0.5">
                  {orgItems.map((item) => {
                    const Icon = item.icon
                    return (
                      <SidebarMenuItem key={item.id}>
                        <SidebarMenuButton
                          isActive={active === item.id}
                          onClick={() => setActive(item.id)}
                          className={collapsed ? "mx-auto size-10 justify-center px-0" : ""}
                        >
                          <Icon className="size-4 shrink-0" />
                          {!collapsed ? <span>{item.label}</span> : null}
                        </SidebarMenuButton>
                        {!collapsed && item.badge ? (
                          <SidebarMenuBadge>{item.badge}</SidebarMenuBadge>
                        ) : null}
                      </SidebarMenuItem>
                    )
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          {/* Footer Profile */}
          <div className="mt-auto border-t border-sidebar-border/70 pt-3">
            <div
              className={
                collapsed
                  ? "flex items-center justify-center"
                  : "flex items-center gap-2.5 px-1.5"
              }
            >
              <Avatar size="sm" disableMotion>
                <AvatarFallback className="text-[10px]">AL</AvatarFallback>
                <AvatarBadge className="bg-emerald-500" />
              </Avatar>
              {!collapsed ? (
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-xs font-medium text-foreground">
                    Alex Lin
                  </span>
                  <span className="truncate text-[10.5px] text-muted-foreground">
                    Pro Team · 4 seats
                  </span>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        {/* Full-Density SaaS Workspace */}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-[11px] border border-border/75 bg-background/95">
          {/* Workspace Header */}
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
              <Button
                size="xs"
                variant="outline"
                onClick={() => setCollapsed((c) => !c)}
              >
                {collapsed ? "Expand" : "Collapse"}
              </Button>
              <Button size="xs">
                <PlusIcon data-icon="inline-start" />
                Deploy
              </Button>
            </div>
          </div>

          {/* Scrollable Workspace Body — Zero Empty Space */}
          <ScrollArea className="min-h-0 flex-1">
            <div className="flex flex-col gap-4 p-5">
              {/* KPI Strip */}
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <div className="rounded-[9px] border border-border/70 bg-card/70 p-3.5">
                  <div className="text-[11px] text-muted-foreground">Requests (24h)</div>
                  <div className="mt-1 font-mono text-base font-semibold text-foreground">
                    2.48M
                  </div>
                  <div className="mt-0.5 text-[11px] text-emerald-600 dark:text-emerald-400">
                    +14.2% vs 7d
                  </div>
                </div>
                <div className="rounded-[9px] border border-border/70 bg-card/70 p-3.5">
                  <div className="text-[11px] text-muted-foreground">P95 Latency</div>
                  <div className="mt-1 font-mono text-base font-semibold text-foreground">
                    38 ms
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    24 edge regions
                  </div>
                </div>
                <div className="rounded-[9px] border border-border/70 bg-card/70 p-3.5">
                  <div className="text-[11px] text-muted-foreground">Error Rate</div>
                  <div className="mt-1 font-mono text-base font-semibold text-foreground">
                    0.02%
                  </div>
                  <div className="mt-0.5 text-[11px] text-emerald-600 dark:text-emerald-400">
                    Within SLA
                  </div>
                </div>
                <div className="rounded-[9px] border border-border/70 bg-card/70 p-3.5">
                  <div className="text-[11px] text-muted-foreground">Availability</div>
                  <div className="mt-1 font-mono text-base font-semibold text-foreground">
                    99.98%
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    0 incidents
                  </div>
                </div>
              </div>

              {/* Dynamic View Based on Selected Sidebar Item */}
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
                        <Badge variant="secondary" disableMotion className="font-mono text-[10px]">
                          {proj.uptime}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <GitBranchIcon className="size-3.5" />
                        <span className="font-mono">{proj.repo}</span>
                        <span>·</span>
                        <span className="font-mono text-foreground">{proj.branch}</span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Traffic: <span className="font-mono text-foreground">{proj.requests}</span>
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
                      <Badge variant="outline" disableMotion className="text-[10.5px]">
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
                        Trigger zero-downtime builds automatically on merges to main.
                      </span>
                    </div>
                    <Switch checked={autoDeploy} onCheckedChange={setAutoDeploy} />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Current Subscription</span>
                    <span className="font-medium text-foreground">Pro Team · $49/seat</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Monthly Bandwidth Used</span>
                    <span className="font-mono text-foreground">684 GB / 1 TB</span>
                  </div>
                  <Progress value={68} className="gap-0" />
                </div>
              ) : (
                <>
                  {/* Recent Deployments List */}
                  <div className="flex flex-col overflow-hidden rounded-[9px] border border-border/70 bg-card/70">
                    <div className="flex items-center justify-between border-b border-border/60 px-4 py-2.5">
                      <span className="text-xs font-semibold text-foreground">
                        Recent Deployments
                      </span>
                      <Badge variant="secondary" disableMotion className="text-[10px]">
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

                  {/* Edge Regions Utilization */}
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
        </div>
      </div>
    </SidebarProvider>
  )
}

function NavbarPrimaryDemo() {
  const [activeNav, setActiveNav] = React.useState("overview")

  const navItems = [
    { id: "overview", label: "Overview" },
    { id: "features", label: "Features" },
    { id: "pricing", label: "Pricing" },
    { id: "changelog", label: "Changelog" },
  ]

  const cards = [
    {
      title: "Global Edge Compute",
      metric: "24 ms median latency",
      desc: "Run API handlers and server-rendered pages milliseconds away from every customer.",
      gradient: "from-sky-500/20 via-indigo-500/10 to-transparent",
    },
    {
      title: "Instant Preview Environments",
      metric: "Every pull request",
      desc: "Share live staging deployments automatically with product and QA reviewers.",
      gradient: "from-violet-500/20 via-fuchsia-500/10 to-transparent",
    },
    {
      title: "Observability Built In",
      metric: "Logs, traces & metrics",
      desc: "Inspect real-time request waterfalls, slow queries, and Core Web Vitals.",
      gradient: "from-emerald-500/20 via-teal-500/10 to-transparent",
    },
    {
      title: "Enterprise Compliance",
      metric: "SOC 2 Type II · SAML SSO",
      desc: "Enforce granular RBAC policies, IP allowlists, and immutable audit exports.",
      gradient: "from-amber-500/20 via-orange-500/10 to-transparent",
    },
  ]

  return (
    <div className="relative h-[440px] w-full overflow-y-auto bg-background">
      <Navbar blurClassName="h-20">
        <NavbarContent className="px-5 sm:px-6 lg:px-6">
          <NavbarBrand>
            <span className="flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <LayersIcon className="size-3.5" />
            </span>
            <span className="text-sm font-semibold tracking-tight text-foreground">
              Acme Cloud
            </span>
          </NavbarBrand>

          <NavbarNav className="hidden sm:flex">
            {navItems.map((item) => (
              <NavbarLink
                key={item.id}
                href={`#${item.id}`}
                isActive={activeNav === item.id}
                onClick={(e) => {
                  e.preventDefault()
                  setActiveNav(item.id)
                }}
              >
                {item.label}
              </NavbarLink>
            ))}
          </NavbarNav>

          <NavbarActions>
            <Button size="xs" variant="ghost">
              Log in
            </Button>
            <Button size="xs">Get Started</Button>
          </NavbarActions>
        </NavbarContent>
      </Navbar>

      <div className="mx-auto flex max-w-2xl flex-col gap-5 px-6 pt-6 pb-12">
        <div className="flex flex-col gap-2">
          <Badge variant="secondary" disableMotion className="w-fit text-[10.5px]">
            Scroll this container to inspect the progressive blur navbar
          </Badge>
          <h3 className="text-2xl font-semibold tracking-tight text-foreground">
            Ship resilient cloud applications faster.
          </h3>
          <p className="text-sm text-muted-foreground">
            Notice how scrolling content smoothly dissolves behind the sticky
            navbar without any hard border or harsh seam.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {cards.map((card) => (
            <Card
              key={card.title}
              size="sm"
              className={`rounded-3xl bg-gradient-to-br ${card.gradient} shadow-none`}
            >
              <CardHeader className="gap-1.5">
                <span className="font-mono text-[10.5px] text-muted-foreground">
                  {card.metric}
                </span>
                <CardTitle className="text-sm">{card.title}</CardTitle>
                <CardDescription className="text-xs leading-relaxed">
                  {card.desc}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}

export function ProgressiveBlurPrimaryDemo() {
  const [mode, setMode] = React.useState<"top" | "bottom" | "both">("both")
  const [blur, setBlur] = React.useState(20)

  const feedItems = [
    { version: "v2.14.0", title: "Edge KV read replicas", accent: "from-sky-500/25 to-indigo-500/10" },
    { version: "v2.13.4", title: "Zero-downtime Postgres failover", accent: "from-emerald-500/25 to-teal-500/10" },
    { version: "v2.13.0", title: "Automated PR preview branches", accent: "from-violet-500/25 to-purple-500/10" },
    { version: "v2.12.2", title: "SAML SSO & SCIM directory sync", accent: "from-amber-500/25 to-orange-500/10" },
    { version: "v2.11.0", title: "Real-time distributed trace viewer", accent: "from-rose-500/25 to-pink-500/10" },
    { version: "v2.10.5", title: "Custom webhook retry backoff", accent: "from-cyan-500/25 to-blue-500/10" },
  ]

  return (
    <div className="flex w-full flex-col">
      {/* Interactive Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/70 bg-muted/20 px-5 py-3">
        <Tabs
          value={mode}
          onValueChange={(v) => setMode(v as "top" | "bottom" | "both")}
        >
          <TabsList className="h-8 p-0.5">
            <TabsTrigger value="top" className="px-3 py-0 text-xs">
              Top
            </TabsTrigger>
            <TabsTrigger value="bottom" className="px-3 py-0 text-xs">
              Bottom
            </TabsTrigger>
            <TabsTrigger value="both" className="px-3 py-0 text-xs">
              Top &amp; Bottom
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex w-48 items-center gap-3">
          <span className="shrink-0 font-mono text-xs text-muted-foreground">
            Blur {blur}px
          </span>
          <Slider
            min={8}
            max={32}
            step={2}
            value={blur}
            onValueChange={(v) => setBlur(v as number)}
            formatValue={(v) => `${v}px`}
          />
        </div>
      </div>

      {/* Scrollable Surface with ProgressiveBlur Overlays */}
      <div className="relative h-[380px] w-full overflow-hidden bg-background">
        {mode === "top" || mode === "both" ? (
          <ProgressiveBlur
            direction="top"
            blur={blur}
            className="z-10 h-24"
          />
        ) : null}

        {mode === "bottom" || mode === "both" ? (
          <ProgressiveBlur
            direction="bottom"
            blur={blur}
            className="z-10 h-24"
          />
        ) : null}

        <div className="no-scrollbar h-full overflow-y-auto px-6 py-14">
          <div className="mx-auto grid max-w-xl grid-cols-1 gap-3.5 sm:grid-cols-2">
            {feedItems.map((item) => (
              <div
                key={item.version}
                className={`flex flex-col gap-1.5 rounded-3xl border border-border/75 bg-gradient-to-br ${item.accent} p-4`}
              >
                <span className="font-mono text-[11px] font-medium text-muted-foreground">
                  {item.version}
                </span>
                <span className="text-sm font-semibold text-foreground">
                  {item.title}
                </span>
                <span className="text-xs text-muted-foreground">
                  Scroll smoothly past the top and bottom edges to inspect the
                  stepped blur fade.
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function BreadcrumbPrimaryDemo() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#home" onClick={(e) => e.preventDefault()}>
            Organization
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbEllipsis />
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="#projects" onClick={(e) => e.preventDefault()}>
            Projects
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Billing Service</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}

function PaginationPrimaryDemo() {
  const [page, setPage] = React.useState(2)

  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href="#prev"
            onClick={(e) => {
              e.preventDefault()
              setPage((p) => Math.max(1, p - 1))
            }}
          />
        </PaginationItem>
        {[1, 2, 3, 4].map((p) => (
          <PaginationItem key={p}>
            <PaginationLink
              href={`#page-${p}`}
              isActive={page === p}
              onClick={(e) => {
                e.preventDefault()
                setPage(p)
              }}
            >
              {p}
            </PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext
            href="#next"
            onClick={(e) => {
              e.preventDefault()
              setPage((p) => Math.min(4, p + 1))
            }}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}

function CardPrimaryDemo() {
  return (
    <div className="grid w-full max-w-lg grid-cols-1 gap-4 sm:grid-cols-2">
      <Card interactive size="sm">
        <CardHeader>
          <Badge variant="secondary" disableMotion className="w-fit text-[10px]">
            Interactive
          </Badge>
          <CardTitle>Pro Workspace</CardTitle>
          <CardDescription>
            Unlimited preview deployments and real-time performance metrics.
          </CardDescription>
        </CardHeader>
        <CardFooter>
          <Button size="xs" variant="outline">
            <Wand2Icon data-icon="inline-start" />
            Upgrade Plan
          </Button>
        </CardFooter>
      </Card>

      <Card size="sm">
        <CardHeader>
          <Badge variant="outline" disableMotion className="w-fit text-[10px]">
            Standard
          </Badge>
          <CardTitle>Monthly Summary</CardTitle>
          <CardDescription>
            Clean frosted container for dashboards, forms, and billing panels.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground">
          12 active seats · $588.00 billed
        </CardContent>
      </Card>
    </div>
  )
}

function CarouselPrimaryDemo() {
  const slides = [
    {
      title: "Global Edge Routing",
      tag: "Infrastructure",
      desc: "Route API traffic to the nearest region with automatic failover.",
      accent: "from-sky-500/12 via-card to-card",
    },
    {
      title: "Zero-Downtime Deploys",
      tag: "CI / CD",
      desc: "Atomic rollouts with instant one-click rollback to any release.",
      accent: "from-violet-500/12 via-card to-card",
    },
    {
      title: "Real-Time Telemetry",
      tag: "Observability",
      desc: "Live traces, P95 latency alerts, and structured log search.",
      accent: "from-emerald-500/12 via-card to-card",
    },
    {
      title: "Enterprise Security",
      tag: "Compliance",
      desc: "SAML SSO, SOC 2 Type II controls, and immutable audit trails.",
      accent: "from-amber-500/12 via-card to-card",
    },
  ]

  return (
    <div className="w-full max-w-md px-12">
      <Carousel opts={{ loop: true, align: "center" }}>
        <CarouselContent>
          {slides.map((slide, idx) => (
            <CarouselItem key={slide.title} className="basis-[86%]">
              <Card
                size="sm"
                className={`min-h-40 justify-between bg-gradient-to-br ${slide.accent}`}
              >
                <CardHeader>
                  <Badge
                    variant="secondary"
                    disableMotion
                    className="w-fit font-mono text-[10px]"
                  >
                    0{idx + 1} / 0{slides.length} · {slide.tag}
                  </Badge>
                  <CardTitle>{slide.title}</CardTitle>
                  <CardDescription>{slide.desc}</CardDescription>
                </CardHeader>
                <CardFooter className="text-[11px] text-muted-foreground">
                  Drag card, click arrows, or tap dots below
                </CardFooter>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
        <CarouselDots />
      </Carousel>
    </div>
  )
}

function ResizablePrimaryDemo() {
  return (
    <div className="h-48 w-full max-w-md overflow-hidden rounded-3xl border border-border/80 bg-card/85">
      <ResizablePanelGroup orientation="horizontal">
        <ResizablePanel defaultSize={38} minSize={25}>
          <div className="flex h-full flex-col items-center justify-center gap-1 p-4 text-center">
            <span className="text-xs font-semibold text-foreground">File Tree</span>
            <span className="text-[11px] text-muted-foreground">Drag divider</span>
          </div>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize={62} minSize={30}>
          <div className="flex h-full flex-col items-center justify-center gap-1 bg-muted/20 p-4 text-center">
            <span className="text-xs font-semibold text-foreground">Code Editor</span>
            <span className="text-[11px] text-muted-foreground">
              Split-pane workspace view
            </span>
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}

function ScrollAreaPrimaryDemo() {
  const releases = Array.from(
    { length: 16 },
    (_, i) => `v2.${16 - i}.0 — Production release`
  )

  return (
    <ScrollArea className="h-56 w-full max-w-xs rounded-3xl border border-border/80 bg-card/85 backdrop-blur-md">
      <div className="flex flex-col gap-2 p-4 pr-5">
        <h4 className="px-1 text-xs font-semibold tracking-tight text-foreground">
          Release History
        </h4>
        {releases.map((entry) => (
          <div
            key={entry}
            className="rounded-[11px] border border-border/60 bg-muted/35 px-3 py-2 font-mono text-xs text-muted-foreground"
          >
            {entry}
          </div>
        ))}
      </div>
    </ScrollArea>
  )
}

function SeparatorPrimaryDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex flex-col gap-0.5">
        <h4 className="text-sm font-medium text-foreground">Acme Cloud Console</h4>
        <p className="text-xs text-muted-foreground">
          Unified infrastructure management for engineering teams.
        </p>
      </div>
      <Separator animated />
      <div className="flex h-5 items-center gap-3 text-xs text-muted-foreground">
        <span>Docs</span>
        <Separator orientation="vertical" animated />
        <span>API</span>
        <Separator orientation="vertical" animated />
        <span>Status</span>
      </div>
    </div>
  )
}

const ASPECT_PRESETS = [
  { id: "16:9", label: "16:9", name: "Widescreen", ratio: 16 / 9, widthClass: "w-full max-w-sm" },
  { id: "4:3", label: "4:3", name: "Classic", ratio: 4 / 3, widthClass: "w-full max-w-xs" },
  { id: "1:1", label: "1:1", name: "Square", ratio: 1, widthClass: "w-56" },
  { id: "21:9", label: "21:9", name: "Cinema", ratio: 21 / 9, widthClass: "w-full max-w-md" },
  { id: "3:4", label: "3:4", name: "Portrait", ratio: 3 / 4, widthClass: "w-44" },
] as const

function AspectRatioPrimaryDemo() {
  const [presetId, setPresetId] = React.useState<string>("16:9")
  const gentle = useVelvetSpring("gentle")
  const preset =
    ASPECT_PRESETS.find((p) => p.id === presetId) ?? ASPECT_PRESETS[0]

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <ToggleGroup
        value={[presetId]}
        onValueChange={(vals) => {
          if (vals.length > 0) setPresetId(vals[0])
        }}
        variant="outline"
        size="sm"
        spacing={0}
      >
        {ASPECT_PRESETS.map((p) => (
          <ToggleGroupItem key={p.id} value={p.id} className="px-3 font-mono text-xs">
            {p.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      <motion.div layout transition={gentle} className={preset.widthClass}>
        <AspectRatio
          key={preset.id}
          ratio={preset.ratio}
          animated
          className="flex items-center justify-center rounded-3xl border border-border/80 bg-gradient-to-br from-muted/80 via-card to-muted/40"
        >
          <div className="flex flex-col items-center gap-1.5 text-center">
            <SparklesIcon className="size-5 text-foreground" />
            <span className="font-mono text-xs font-medium text-foreground">
              {preset.label} · {preset.name}
            </span>
          </div>
        </AspectRatio>
      </motion.div>
    </div>
  )
}

export function ComponentPrimaryDemoPhase3({ slug }: { slug: ComponentSlug }) {
  switch (slug) {
    case "tabs":
      return <TabsPrimaryDemo />
    case "accordion":
      return <AccordionPrimaryDemo />
    case "collapsible":
      return <CollapsiblePrimaryDemo />
    case "navigation-menu":
      return <NavigationMenuPrimaryDemo />
    case "menubar":
      return <MenubarPrimaryDemo />
    case "navbar":
      return <NavbarPrimaryDemo />
    case "sidebar":
      return <SidebarPrimaryDemo />
    case "breadcrumb":
      return <BreadcrumbPrimaryDemo />
    case "pagination":
      return <PaginationPrimaryDemo />
    case "card":
      return <CardPrimaryDemo />
    case "carousel":
      return <CarouselPrimaryDemo />
    case "resizable":
      return <ResizablePrimaryDemo />
    case "scroll-area":
      return <ScrollAreaPrimaryDemo />
    case "separator":
      return <SeparatorPrimaryDemo />
    case "aspect-ratio":
      return <AspectRatioPrimaryDemo />
    default:
      return null
  }
}

export function ComponentExampleDemoPhase3({ exampleId }: { exampleId: string }) {
  switch (exampleId) {
    case "tabs-line":
      return <TabsLineDemo />
    default:
      return null
  }
}
