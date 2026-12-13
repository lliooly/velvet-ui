"use client"

import * as React from "react"
import { LayersIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Navbar,
  NavbarActions,
  NavbarBrand,
  NavbarContent,
  NavbarLink,
  NavbarNav,
} from "@/components/ui/navbar"

export function NavbarDemo() {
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
