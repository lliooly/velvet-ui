"use client"

import * as React from "react"
import { RotateCcwIcon } from "lucide-react"

import { useSiteTranslations } from "@/data/site-i18n"
import {
  VelvetMotionProvider,
  type VelvetSpringName,
} from "@/lib/motion"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const SPEED_OPTIONS = [
  { label: "1×", value: "1" },
  { label: "0.5×", value: "0.5" },
  { label: "0.25×", value: "0.25" },
] as const

export interface MotionLabProps {
  title: string
  description?: string
  spring?: VelvetSpringName
  /** Removes stage padding so full-app layouts (Sidebar, Navbar) fill the stage edge-to-edge */
  fullBleed?: boolean
  children: React.ReactNode
  className?: string
}

export function MotionLab({
  title,
  description,
  fullBleed = false,
  children,
  className,
}: MotionLabProps) {
  const tChrome = useSiteTranslations("docsChrome")
  const [timeScale, setTimeScale] = React.useState<string>("1")
  const [motionEnabled, setMotionEnabled] = React.useState(true)
  const [replayKey, setReplayKey] = React.useState(0)
  const switchId = React.useId()

  const numericTimeScale = Number(timeScale) || 1

  return (
    <Card
      size="sm"
      className={cn(
        "gap-0 overflow-hidden rounded-3xl py-0 shadow-none",
        className
      )}
    >
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/75 bg-muted/25 px-4 py-3">
        <div className="flex flex-col gap-0.5">
          <h3 className="text-sm font-semibold tracking-tight text-foreground">
            {title}
          </h3>
          {description ? (
            <p className="text-xs text-muted-foreground">{description}</p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Speed Selector using Velvet Tabs (draggable thumb) */}
          <Tabs value={timeScale} onValueChange={(v) => setTimeScale(String(v))}>
            <TabsList className="h-8 p-0.5">
              {SPEED_OPTIONS.map((option) => (
                <TabsTrigger
                  key={option.value}
                  value={option.value}
                  className="min-w-10 px-2.5 py-0 font-mono text-xs"
                >
                  {option.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          {/* A/B Motion Switch using Velvet Label + Switch */}
          <div className="inline-flex h-8 items-center gap-2 rounded-full border border-border/80 bg-background/70 px-3 backdrop-blur-md dark:bg-input/25">
            <Label
              htmlFor={switchId}
              className="cursor-pointer text-xs font-medium whitespace-nowrap text-foreground"
            >
              {motionEnabled ? tChrome("motionOn") : tChrome("motionOff")}
            </Label>
            <Switch
              id={switchId}
              size="sm"
              checked={motionEnabled}
              onCheckedChange={setMotionEnabled}
              aria-label="Toggle Velvet motion"
            />
          </div>

          {/* Replay Button with Velvet Tooltip */}
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="outline"
                  size="icon-sm"
                  aria-label={tChrome("replay")}
                  onClick={() => setReplayKey((k) => k + 1)}
                >
                  <RotateCcwIcon className="size-3.5" />
                </Button>
              }
            />
            <TooltipContent side="top">{tChrome("replay")}</TooltipContent>
          </Tooltip>
        </div>
      </div>

      {/* Stage */}
      <VelvetMotionProvider
        timeScale={numericTimeScale}
        disabled={!motionEnabled}
        reducedMotion="never"
      >
        <div
          key={replayKey}
          className={cn(
            "relative flex min-h-48 flex-col items-center justify-center gap-6",
            fullBleed
              ? "p-0"
              : "bg-[radial-gradient(circle_at_1px_1px,var(--border)_1px,transparent_0)] bg-[length:20px_20px] p-6 sm:p-10"
          )}
        >
          {children}
        </div>
      </VelvetMotionProvider>
    </Card>
  )
}
