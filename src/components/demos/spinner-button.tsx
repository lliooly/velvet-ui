import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

export function SpinnerButtonDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <Button variant="outline" disabled>
        <Spinner />
        Deploying...
      </Button>
      <Badge variant="secondary">
        <Spinner className="size-3" />
        Syncing
      </Badge>
    </div>
  )
}
