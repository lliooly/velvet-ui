import { InboxIcon, SparklesIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

export function EmptyDemo() {
  return (
    <div className="w-full max-w-md">
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <InboxIcon />
          </EmptyMedia>
          <EmptyTitle>No failed deployments</EmptyTitle>
          <EmptyDescription>
            All production services are running normally across your clusters.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button size="sm" variant="outline">
            <SparklesIcon data-icon="inline-start" />
            New Deployment
          </Button>
        </EmptyContent>
      </Empty>
    </div>
  )
}
