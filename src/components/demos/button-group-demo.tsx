import { BellIcon, LayersIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
} from "@/components/ui/button-group"

export function ButtonGroupDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <ButtonGroup>
        <Button variant="outline" size="sm">
          <LayersIcon data-icon="inline-start" />
          Layers
        </Button>
        <Button variant="outline" size="sm">
          <BellIcon data-icon="inline-start" />
          Alerts
        </Button>
        <Button variant="outline" size="sm">
          Deploy
        </Button>
      </ButtonGroup>

      <ButtonGroup>
        <ButtonGroupText>Environment</ButtonGroupText>
        <ButtonGroupSeparator />
        <Button variant="outline" size="sm">
          Staging
        </Button>
        <Button variant="outline" size="sm">
          Prod
        </Button>
      </ButtonGroup>
    </div>
  )
}
