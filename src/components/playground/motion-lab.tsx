"use client"

import * as React from "react"
import { RotateCcwIcon, SparklesIcon } from "lucide-react"

import {
  VelvetMotionProvider,
  velvetSprings,
  type VelvetSpringName,
} from "@/lib/motion"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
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
  children: React.ReactNode
  className?: string
}

export function MotionLab({
  title,
  description,
  spring = "velvet",
  children,
  className,
}: MotionLabProps) {
  const [timeScale, setTimeScale] = React.useState<string>("1")
  const [motionEnabled, setMotionEnabled] = React.useState(true)
  const [replayKey, setReplayKey] = React.useState(0)

  const springConfig = velvetSprings[spring]
  const numericTimeScale = Number(timeScale) || 1

  return (
    <section
      className={cn(
        "flex flex-col overflow-hidden rounded-3xl border border-border/80 bg-card/90 shadow-xs",
        className
      )}
    >
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/80 bg-muted/30 px-4 py-3">
        <div className="flex flex-col gap-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold tracking-tight text-foreground">
              {title}
            </h3>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Badge
                    variant="outline"
                    disableMotion
                    className="cursor-default font-mono text-[10.5px] text-muted-foreground"
                  >
                    {spring} · k={springConfig.stiffness} d={springConfig.damping}
                  </Badge>
                }
              />
              <TooltipContent side="top">
                Spring preset: stiffness {springConfig.stiffness}, damping{" "}
                {springConfig.damping}, mass {springConfig.mass}
              </TooltipContent>
            </Tooltip>
          </div>
          {description ? (
            <p className="text-xs text-muted-foreground">{description}</p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Speed Selector using Velvet ToggleGroup */}
          <ToggleGroup
            value={[timeScale]}
            onValueChange={(values) => {
              if (values.length > 0) setTimeScale(values[0])
            }}
            variant="outline"
            size="sm"
            spacing={0}
            aria-label="Animation playback speed"
          >
            {SPEED_OPTIONS.map((option) => (
              <ToggleGroupItem
                key={option.value}
                value={option.value}
                className="h-7 min-w-10 px-2.5 font-mono text-xs"
              >
                {option.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>

          {/* A/B Motion Switch using Velvet Switch */}
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border/80 bg-background/70 px-2.5 py-1 text-xs font-medium text-foreground backdrop-blur-md">
            <SparklesIcon className="size-3 text-muted-foreground" />
            <span className="select-none">
              {motionEnabled ? "Velvet" : "Static"}
            </span>
            <Switch
              size="sm"
              checked={motionEnabled}
              onCheckedChange={setMotionEnabled}
              aria-label="Toggle Velvet motion"
            />
          </label>

          {/* Replay Button with Velvet Tooltip */}
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Replay entrance animation"
                  onClick={() => setReplayKey((k) => k + 1)}
                >
                  <RotateCcwIcon />
                </Button>
              }
            />
            <TooltipContent side="top">Replay entrance animation</TooltipContent>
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
          className="relative flex min-h-44 flex-col items-center justify-center gap-6 bg-[radial-gradient(circle_at_1px_1px,var(--border)_1px,transparent_0)] bg-[length:20px_20px] p-6 sm:p-10"
        >
          {children}
        </div>
      </VelvetMotionProvider>
    </section>
  )
}
