"use client"

import * as React from "react"
import { motion } from "motion/react"

import { useSiteTranslations } from "@/data/site-i18n"
import {
  useVelvetSpring,
  type VelvetSpringName,
} from "@/lib/motion"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

const SPRING_META: {
  name: VelvetSpringName
  label: string
  usage: string
}[] = [
  {
    name: "gentle",
    label: "Gentle",
    usage: "Default fluid surfaces and panels",
  },
  {
    name: "velvet",
    label: "Velvet",
    usage: "Overlays, tabs, and shared layouts",
  },
  {
    name: "snappy",
    label: "Snappy",
    usage: "Responsive interactive controls",
  },
  {
    name: "micro",
    label: "Micro",
    usage: "Badges, tooltips, and keycaps",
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

  return (
    <Card
      interactive
      size="sm"
      role="button"
      tabIndex={0}
      onClick={onToggle}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          onToggle()
        }
      }}
      className="gap-3 rounded-3xl p-4 text-left shadow-none"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-foreground">{label}</span>
      </div>

      <div className="relative h-7 w-full overflow-hidden rounded-full border border-border/80 bg-muted/55 p-1">
        <motion.div
          animate={{ x: active ? "100%" : "0%" }}
          transition={spring}
          className="h-full w-1/2 rounded-full bg-primary"
        />
      </div>

      <span className="text-xs text-muted-foreground">{usage}</span>
    </Card>
  )
}

export function SpringShowcase({ className }: { className?: string }) {
  const tChrome = useSiteTranslations("docsChrome")
  const [toggled, setToggled] = React.useState(false)

  return (
    <div className={cn("flex w-full flex-col gap-4", className)}>
      <div className="flex justify-end">
        <Button
          size="xs"
          variant="outline"
          onClick={() => setToggled((prev) => !prev)}
        >
          {tChrome("triggerAll")}
        </Button>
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
