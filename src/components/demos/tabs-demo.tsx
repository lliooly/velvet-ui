import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function TabsDemo() {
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
