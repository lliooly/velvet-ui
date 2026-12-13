"use client"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"

export function SheetDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {(["right", "left", "top", "bottom"] as const).map((side) => (
        <Sheet key={side}>
          <SheetTrigger render={<Button variant="outline" />}>
            {side.charAt(0).toUpperCase() + side.slice(1)}
          </SheetTrigger>
          <SheetContent side={side}>
            <SheetHeader>
              <SheetTitle>Frosted Sheet ({side})</SheetTitle>
              <SheetDescription>
                Slides smoothly from the {side} edge with Q-elastic spring
                physics and frosted glass blur.
              </SheetDescription>
            </SheetHeader>
            <div className="flex flex-col gap-4 px-6">
              <div className="flex items-center justify-between text-sm">
                <span>Frosted glass sheen</span>
                <Switch defaultChecked />
              </div>
              <div className="flex flex-col gap-2">
                <span className="text-xs font-medium text-muted-foreground">
                  Spring intensity
                </span>
                <Slider defaultValue={70} formatValue={(v) => `${v}%`} />
              </div>
            </div>
            <SheetFooter>
              <Button>Apply Settings</Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      ))}
    </div>
  )
}
