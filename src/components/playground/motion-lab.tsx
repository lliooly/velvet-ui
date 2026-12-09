"use client"

import * as React from "react"
import { RotateCcwIcon, SparklesIcon, SquareIcon } from "lucide-react"
import { motion } from "motion/react"

import {
  VelvetMotionProvider,
  velvetSprings,
  type VelvetSpringName,
} from "@/lib/motion"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

const SPEED_OPTIONS = [
  { label: "1×", value: 1 },
  { label: "0.5×", value: 0.5 },
  { label: "0.25×", value: 0.25 },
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
  const [timeScale, setTimeScale] = React.useState<number>(1)
  const [motionEnabled, setMotionEnabled] = React.useState(true)
  const [replayKey, setReplayKey] = React.useState(0)
  const speedGroupId = React.useId()

  const springConfig = velvetSprings[spring]

  return (
    <section
      className={cn(
        "flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs",
        className
      )}
    >
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/30 px-4 py-3">
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold tracking-tight text-foreground">
              {title}
            </h3>
            <span className="rounded-md border border-border bg-background px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
              {spring} · k={springConfig.stiffness} d={springConfig.damping}
            </span>
          </div>
          {description ? (
            <p className="text-xs text-muted-foreground">{description}</p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Speed Selector */}
          <div
            role="group"
            aria-label="Animation playback speed"
            className="inline-flex items-center rounded-lg border border-border bg-background p-0.5"
          >
            {SPEED_OPTIONS.map((option) => {
              const active = timeScale === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setTimeScale(option.value)}
                  className={cn(
                    "relative rounded-md px-2 py-1 font-mono text-xs transition-colors",
                    active
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId={`speed-pill-${speedGroupId}`}
                      transition={velvetSprings.snappy}
                      className="absolute inset-0 rounded-md bg-muted"
                    />
                  ) : null}
                  <span className="relative z-10">{option.label}</span>
                </button>
              )
            })}
          </div>

          {/* A/B Motion Toggle */}
          <Button
            variant={motionEnabled ? "secondary" : "outline"}
            size="sm"
            onClick={() => setMotionEnabled((prev) => !prev)}
            className="gap-1.5 text-xs"
          >
            {motionEnabled ? (
              <>
                <SparklesIcon data-icon="inline-start" />
                Velvet On
              </>
            ) : (
              <>
                <SquareIcon data-icon="inline-start" />
                Static
              </>
            )}
          </Button>

          {/* Replay */}
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Replay entrance animation"
            onClick={() => setReplayKey((k) => k + 1)}
          >
            <RotateCcwIcon />
          </Button>
        </div>
      </div>

      {/* Stage */}
      <VelvetMotionProvider
        timeScale={timeScale}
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
