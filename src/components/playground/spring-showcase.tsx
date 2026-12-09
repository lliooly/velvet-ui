"use client"

import * as React from "react"
import { motion } from "motion/react"

import {
  useVelvetSpring,
  velvetSprings,
  type VelvetSpringName,
} from "@/lib/motion"
import { cn } from "@/lib/utils"

const SPRING_META: {
  name: VelvetSpringName
  label: string
  usage: string
}[] = [
  {
    name: "micro",
    label: "Micro",
    usage: "Icon nudges, badges, OTP cells",
  },
  {
    name: "snappy",
    label: "Snappy",
    usage: "Button tap, Switch, Checkbox, Toggle",
  },
  {
    name: "velvet",
    label: "Velvet",
    usage: "Dialog, Popover, Dropdown, Tabs",
  },
  {
    name: "gentle",
    label: "Gentle",
    usage: "Accordion, Sheet, Drawer, height",
  },
]

function SpringTrack({
  name,
  label,
  usage,
  active,
  onToggle,
}: {
  name: VelvetSpringName
  label: string
  usage: string
  active: boolean
  onToggle: () => void
}) {
  const spring = useVelvetSpring(name)
  const raw = velvetSprings[name]

  return (
    <button
      type="button"
      onClick={onToggle}
      className="group flex flex-col gap-3 rounded-xl border border-border bg-background/80 p-3.5 text-left transition-colors hover:bg-muted/40"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-foreground">{label}</span>
        <span className="font-mono text-[10px] text-muted-foreground">
          k={raw.stiffness} d={raw.damping} m={raw.mass}
        </span>
      </div>

      <div className="relative h-7 w-full overflow-hidden rounded-full border border-border bg-muted/50 p-1">
        <motion.div
          animate={{ x: active ? "calc(100% - 0px)" : "0%" }}
          transition={spring}
          className="h-full w-1/2 rounded-full bg-primary shadow-xs"
        />
      </div>

      <span className="text-[11px] text-muted-foreground">{usage}</span>
    </button>
  )
}

export function SpringShowcase({ className }: { className?: string }) {
  const [toggled, setToggled] = React.useState(false)

  return (
    <div className={cn("flex w-full flex-col gap-4", className)}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          Click any track to compare all four Velvet spring presets side-by-side.
        </p>
        <button
          type="button"
          onClick={() => setToggled((prev) => !prev)}
          className="text-xs font-medium text-foreground underline underline-offset-4 hover:text-primary/80"
        >
          Trigger all
        </button>
      </div>
      <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
        {SPRING_META.map((item) => (
          <SpringTrack
            key={item.name}
            {...item}
            active={toggled}
            onToggle={() => setToggled((prev) => !prev)}
          />
        ))}
      </div>
    </div>
  )
}
