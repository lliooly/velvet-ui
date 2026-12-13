"use client"

import * as React from "react"

import { Slider } from "@/components/ui/slider"

export function SliderDemo() {
  const [volume, setVolume] = React.useState(64)
  const [range, setRange] = React.useState<number[]>([25, 78])

  return (
    <div className="flex w-full max-w-md flex-col gap-8 pt-4">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-foreground">Volume</span>
          <span className="font-mono text-muted-foreground tabular-nums">
            {volume}%
          </span>
        </div>
        <Slider
          value={volume}
          onValueChange={(v) => setVolume(v as number)}
          formatValue={(v) => `${v}%`}
          max={100}
          step={1}
        />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-foreground">Price Range</span>
          <span className="font-mono text-muted-foreground tabular-nums">
            ${range[0]} – ${range[1]}
          </span>
        </div>
        <Slider
          value={range}
          onValueChange={(v) => setRange(v as number[])}
          formatValue={(v) => `$${v}`}
          max={100}
          step={1}
        />
      </div>
    </div>
  )
}
