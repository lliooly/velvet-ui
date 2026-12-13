import { CheckIcon, PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

export function ButtonSizesDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button size="xs" variant="outline">
        XS
      </Button>
      <Button size="sm" variant="outline">
        Small
      </Button>
      <Button size="default" variant="outline">
        Default
      </Button>
      <Button size="lg" variant="outline">
        Large
      </Button>
      <Button size="icon" variant="outline" aria-label="Add">
        <PlusIcon />
      </Button>
      <Button size="icon-sm" variant="secondary" aria-label="Confirm">
        <CheckIcon />
      </Button>
    </div>
  )
}
