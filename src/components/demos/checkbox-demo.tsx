"use client"

import * as React from "react"

import { Checkbox } from "@/components/ui/checkbox"

export function CheckboxDemo() {
  const [checks, setChecks] = React.useState({
    motion: true,
    reduced: true,
    haptics: false,
  })
  const count = Object.values(checks).filter(Boolean).length
  const allChecked = count === 3
  const someChecked = count > 0 && !allChecked

  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <label className="flex cursor-pointer items-center gap-2.5 border-b border-border pb-2.5 text-sm font-medium">
        <Checkbox
          checked={allChecked}
          indeterminate={someChecked}
          onCheckedChange={(checked) =>
            setChecks({ motion: checked, reduced: checked, haptics: checked })
          }
        />
        <span>Select all preferences</span>
      </label>

      <label className="flex cursor-pointer items-center gap-2.5 pl-4 text-sm">
        <Checkbox
          checked={checks.motion}
          onCheckedChange={(v) => setChecks((p) => ({ ...p, motion: v }))}
        />
        <span>Deployment status alerts</span>
      </label>

      <label className="flex cursor-pointer items-center gap-2.5 pl-4 text-sm">
        <Checkbox
          checked={checks.reduced}
          onCheckedChange={(v) => setChecks((p) => ({ ...p, reduced: v }))}
        />
        <span>Weekly usage summary</span>
      </label>

      <label className="flex cursor-pointer items-center gap-2.5 pl-4 text-sm">
        <Checkbox
          checked={checks.haptics}
          onCheckedChange={(v) => setChecks((p) => ({ ...p, haptics: v }))}
        />
        <span>Security &amp; audit logs</span>
      </label>
    </div>
  )
}
