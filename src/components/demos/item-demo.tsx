import { SparklesIcon, ZapIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"

export function ItemDemo() {
  return (
    <ItemGroup className="w-full max-w-md">
      <Item variant="outline" interactive>
        <ItemMedia variant="icon">
          <SparklesIcon className="text-foreground" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>GitHub Repository Sync</ItemTitle>
          <ItemDescription>
            Automatically build and deploy preview environments on every pull request.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Badge variant="secondary" disableMotion>Connected</Badge>
        </ItemActions>
      </Item>

      <Item variant="outline" interactive>
        <ItemMedia variant="icon">
          <ZapIcon className="text-foreground" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Stripe Billing Webhooks</ItemTitle>
          <ItemDescription>
            Sync subscription invoices, seat counts, and payment alerts in real time.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Badge variant="outline" disableMotion>Active</Badge>
        </ItemActions>
      </Item>
    </ItemGroup>
  )
}
