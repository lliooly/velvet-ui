"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Slider } from "@/components/ui/slider"

export function PopoverDemo() {
  const [stiffness, setStiffness] = React.useState(150)

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {(["top", "bottom", "left", "right"] as const).map((side) => (
        <Popover key={side}>
          <PopoverTrigger render={<Button variant="outline" size="sm" />}>
            Popover ({side})
          </PopoverTrigger>
          <PopoverContent side={side} className="w-76">
            <PopoverHeader>
              <PopoverTitle>Rate Limit Threshold</PopoverTitle>
              <PopoverDescription>
                Configure requests per second for your {side} edge region.
              </PopoverDescription>
            </PopoverHeader>
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium">Max req/sec</span>
                <span className="font-mono text-muted-foreground tabular-nums">
                  {stiffness}
                </span>
              </div>
              <Slider
                min={80}
                max={300}
                value={stiffness}
                onValueChange={(v) => setStiffness(v as number)}
              />
            </div>
          </PopoverContent>
        </Popover>
      ))}
    </div>
  )
}
