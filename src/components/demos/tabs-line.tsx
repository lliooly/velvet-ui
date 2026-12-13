import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function TabsLineDemo() {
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
