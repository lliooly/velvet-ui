"use client"

import * as React from "react"

import { Switch } from "@/components/ui/switch"

export function SwitchDemo() {
  const [notifications, setNotifications] = React.useState(true)
  const [compact, setCompact] = React.useState(false)

  return (
    <div className="flex flex-wrap items-center justify-center gap-8 select-none">
      <label className="flex cursor-pointer items-center gap-3 text-sm font-medium">
        <Switch checked={notifications} onCheckedChange={setNotifications} />
        <span>Drag or Click ({notifications ? "On" : "Off"})</span>
      </label>

      <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium">
        <Switch size="sm" checked={compact} onCheckedChange={setCompact} />
        <span>Small ({compact ? "On" : "Off"})</span>
      </label>

      <label className="flex cursor-not-allowed items-center gap-3 text-sm text-muted-foreground">
        <Switch disabled defaultChecked />
        <span>Disabled</span>
      </label>
    </div>
  )
}
