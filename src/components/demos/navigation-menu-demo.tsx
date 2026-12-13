"use client"

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"

export function NavigationMenuDemo() {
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
