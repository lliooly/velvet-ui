"use client"

import * as React from "react"
import { ChevronsUpDownIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

export function CollapsibleDemo() {
  const [open, setOpen] = React.useState(true)

  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      className="flex w-full max-w-sm flex-col gap-2.5"
    >
      <div className="flex items-center justify-between gap-3 rounded-3xl border border-border/80 bg-card/80 px-4 py-2.5">
        <span className="text-sm font-medium">Changed files · PR #418</span>
        <CollapsibleTrigger
          render={
            <Button variant="ghost" size="icon-sm" aria-label="Toggle files">
              <ChevronsUpDownIcon />
            </Button>
          }
        />
      </div>
      <div className="rounded-2xl border border-border/70 bg-muted/35 px-4 py-2.5 font-mono text-xs">
        src/server/billing/invoices.ts
      </div>
      <CollapsibleContent className="flex flex-col gap-2">
        <div className="rounded-2xl border border-border/70 bg-muted/35 px-4 py-2.5 font-mono text-xs">
          src/app/api/webhooks/stripe/route.ts
        </div>
        <div className="rounded-2xl border border-border/70 bg-muted/35 px-4 py-2.5 font-mono text-xs">
          src/components/billing/plan-summary.tsx
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}
