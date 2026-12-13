import { Wand2Icon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export function CardDemo() {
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
