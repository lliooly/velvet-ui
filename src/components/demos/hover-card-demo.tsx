import { SparklesIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card"

export function HoverCardDemo() {
  return (
    <HoverCard>
      <HoverCardTrigger render={<Button variant="outline" />}>
        <SparklesIcon data-icon="inline-start" />
        @acme-cloud
      </HoverCardTrigger>
      <HoverCardContent className="w-80">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <SparklesIcon className="size-4" />
              </span>
              <div className="flex flex-col">
                <span className="text-sm font-semibold">Acme Cloud</span>
                <span className="text-xs text-muted-foreground">
                  @acme-cloud
                </span>
              </div>
            </div>
            <Badge variant="secondary">Enterprise</Badge>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Managed edge infrastructure, automated CI/CD previews, and real-time
            observability for modern engineering teams.
          </p>
        </div>
      </HoverCardContent>
    </HoverCard>
  )
}
