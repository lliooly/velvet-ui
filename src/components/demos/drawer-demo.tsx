"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { Slider } from "@/components/ui/slider"

export function DrawerDemo() {
  const [intensity, setIntensity] = React.useState(68)

  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="outline" />}>
        Open Swipeable Drawer
      </DrawerTrigger>
      <DrawerContent className="mx-auto max-w-lg">
        <DrawerHeader>
          <DrawerTitle>Display Settings</DrawerTitle>
          <DrawerDescription>
            Adjust surface contrast or drag downward to dismiss smoothly.
          </DrawerDescription>
        </DrawerHeader>
        <div className="flex flex-col gap-4 p-6">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium">Blur intensity</span>
            <span className="font-mono text-muted-foreground tabular-nums">
              {intensity}%
            </span>
          </div>
          <Slider
            value={intensity}
            onValueChange={(v) => setIntensity(v as number)}
            formatValue={(v) => `${v}%`}
          />
        </div>
        <DrawerFooter>
          <DrawerClose render={<Button />}>Done</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
