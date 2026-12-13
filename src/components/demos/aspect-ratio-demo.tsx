"use client"

import * as React from "react"
import { SparklesIcon } from "lucide-react"
import { motion } from "motion/react"

import { useVelvetSpring } from "@/lib/motion"
import { AspectRatio } from "@/components/ui/aspect-ratio"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

const ASPECT_PRESETS = [
  { id: "16:9", label: "16:9", name: "Widescreen", ratio: 16 / 9, widthClass: "w-full max-w-sm" },
  { id: "4:3", label: "4:3", name: "Classic", ratio: 4 / 3, widthClass: "w-full max-w-xs" },
  { id: "1:1", label: "1:1", name: "Square", ratio: 1, widthClass: "w-56" },
  { id: "21:9", label: "21:9", name: "Cinema", ratio: 21 / 9, widthClass: "w-full max-w-md" },
  { id: "3:4", label: "3:4", name: "Portrait", ratio: 3 / 4, widthClass: "w-44" },
] as const

export function AspectRatioDemo() {
  const [presetId, setPresetId] = React.useState<string>("16:9")
  const gentle = useVelvetSpring("gentle")
  const preset =
    ASPECT_PRESETS.find((p) => p.id === presetId) ?? ASPECT_PRESETS[0]

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <ToggleGroup
        value={[presetId]}
        onValueChange={(vals) => {
          if (vals.length > 0) setPresetId(vals[0])
        }}
        variant="outline"
        size="sm"
        spacing={0}
      >
        {ASPECT_PRESETS.map((p) => (
          <ToggleGroupItem key={p.id} value={p.id} className="px-3 font-mono text-xs">
            {p.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      <motion.div layout transition={gentle} className={preset.widthClass}>
        <AspectRatio
          key={preset.id}
          ratio={preset.ratio}
          animated
          className="flex items-center justify-center rounded-3xl border border-border/80 bg-gradient-to-br from-muted/80 via-card to-muted/40"
        >
          <div className="flex flex-col items-center gap-1.5 text-center">
            <SparklesIcon className="size-5 text-foreground" />
            <span className="font-mono text-xs font-medium text-foreground">
              {preset.label} · {preset.name}
            </span>
          </div>
        </AspectRatio>
      </motion.div>
    </div>
  )
}
