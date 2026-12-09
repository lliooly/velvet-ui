"use client"

import * as React from "react"
import {
  AlignCenterIcon,
  AlignLeftIcon,
  AlignRightIcon,
  ArrowRightIcon,
  BoldIcon,
  BookmarkIcon,
  CheckIcon,
  ItalicIcon,
  PlusIcon,
  ShuffleIcon,
  Trash2Icon,
  UnderlineIcon,
  XIcon,
} from "lucide-react"
import { AnimatePresence } from "motion/react"

import { MotionLab } from "@/components/playground/motion-lab"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress"
import {
  RadioGroup,
  RadioGroupCard,
  RadioGroupItem,
} from "@/components/ui/radio-group"
import { Skeleton } from "@/components/ui/skeleton"
import { Slider } from "@/components/ui/slider"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { Toggle } from "@/components/ui/toggle"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

export function Phase1Demos() {
  // Switch state
  const [notifications, setNotifications] = React.useState(true)
  const [compactSwitch, setCompactSwitch] = React.useState(false)

  // Checkbox state
  const [checks, setChecks] = React.useState({
    motion: true,
    reduced: true,
    haptics: false,
  })
  const checkedCount = Object.values(checks).filter(Boolean).length
  const allChecked = checkedCount === 3
  const someChecked = checkedCount > 0 && !allChecked

  // Radio state
  const [plan, setPlan] = React.useState("velvet")

  // ToggleGroup states
  const [alignment, setAlignment] = React.useState<string[]>(["left"])
  const [formats, setFormats] = React.useState<string[]>(["bold"])

  // Slider states
  const [volume, setVolume] = React.useState(64)
  const [range, setRange] = React.useState<number[]>([25, 78])

  // Input / Textarea validation demo
  const [email, setEmail] = React.useState("")
  const [bio, setBio] = React.useState("")
  const [invalid, setInvalid] = React.useState(false)

  // Badge interactive tags
  const [tags, setTags] = React.useState([
    "Liquid Glass",
    "Base UI",
    "Motion",
    "Frosted",
  ])
  const [tagCounter, setTagCounter] = React.useState(1)

  // Progress state
  const [progress, setProgress] = React.useState<number | null>(62)

  // Loading button demo
  const [submitting, setSubmitting] = React.useState(false)

  return (
    <div className="flex flex-col gap-8">
      {/* 1. Button */}
      <div id="demo-button" className="scroll-mt-20">
        <MotionLab
          title="Button"
          description="Liquid frosted glass feel: press & hold to lift and drag magnetically, with pointer-following sheen."
          spring="gentle"
        >
          <div className="flex flex-col items-center gap-5">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button>
                Get Started
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="destructive">
                <Trash2Icon data-icon="inline-start" />
                Delete
              </Button>
              <Button variant="link">Link</Button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button size="xs" variant="outline">
                XS
              </Button>
              <Button size="sm" variant="outline">
                Small
              </Button>
              <Button size="default" variant="outline">
                Default
              </Button>
              <Button size="lg" variant="outline">
                Large
              </Button>
              <Button size="icon" variant="outline" aria-label="Add">
                <PlusIcon />
              </Button>
              <Button size="icon-sm" variant="secondary" aria-label="Confirm">
                <CheckIcon />
              </Button>
              <Button
                variant="outline"
                disabled={submitting}
                onClick={() => {
                  setSubmitting(true)
                  setTimeout(() => setSubmitting(false), 1400)
                }}
              >
                {submitting ? <Spinner /> : null}
                {submitting ? "Saving..." : "Click to Load"}
              </Button>
              <Button disabled>Disabled</Button>
            </div>
          </div>
        </MotionLab>
      </div>

      {/* 2. Switch */}
      <div id="demo-switch" className="scroll-mt-20">
        <MotionLab
          title="Switch"
          description="Supports both click AND drag-to-toggle, with volumetric thumb pop-up on press and Q-elastic settle."
          spring="gentle"
        >
          <div className="flex flex-wrap items-center justify-center gap-8 select-none">
            <label className="flex cursor-pointer items-center gap-3 text-sm font-medium">
              <Switch
                checked={notifications}
                onCheckedChange={setNotifications}
              />
              <span>Drag or Click ({notifications ? "On" : "Off"})</span>
            </label>

            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium">
              <Switch
                size="sm"
                checked={compactSwitch}
                onCheckedChange={setCompactSwitch}
              />
              <span>Small ({compactSwitch ? "On" : "Off"})</span>
            </label>

            <label className="flex cursor-not-allowed items-center gap-3 text-sm text-muted-foreground">
              <Switch disabled defaultChecked />
              <span>Disabled</span>
            </label>
          </div>
        </MotionLab>
      </div>

      {/* 3. Checkbox & RadioGroup */}
      <div
        id="demo-selection"
        className="grid scroll-mt-20 grid-cols-1 gap-8 lg:grid-cols-2"
      >
        <MotionLab
          title="Checkbox"
          description="Left-to-right checkmark draw, right-to-left uncheck, and smooth SVG morph between (−) and (✓)."
          spring="gentle"
        >
          <div className="flex w-full max-w-xs flex-col gap-3">
            <label className="flex cursor-pointer items-center gap-2.5 border-b border-border pb-2.5 text-sm font-medium">
              <Checkbox
                checked={allChecked}
                indeterminate={someChecked}
                onCheckedChange={(checked) =>
                  setChecks({
                    motion: checked,
                    reduced: checked,
                    haptics: checked,
                  })
                }
              />
              <span>Select all preferences</span>
            </label>

            <label className="flex cursor-pointer items-center gap-2.5 pl-4 text-sm">
              <Checkbox
                checked={checks.motion}
                onCheckedChange={(v) =>
                  setChecks((prev) => ({ ...prev, motion: v }))
                }
              />
              <span>Q-elastic spring physics</span>
            </label>

            <label className="flex cursor-pointer items-center gap-2.5 pl-4 text-sm">
              <Checkbox
                checked={checks.reduced}
                onCheckedChange={(v) =>
                  setChecks((prev) => ({ ...prev, reduced: v }))
                }
              />
              <span>Frosted glass sheen</span>
            </label>

            <label className="flex cursor-pointer items-center gap-2.5 pl-4 text-sm">
              <Checkbox
                checked={checks.haptics}
                onCheckedChange={(v) =>
                  setChecks((prev) => ({ ...prev, haptics: v }))
                }
              />
              <span>Pointer-follow magnetism</span>
            </label>
          </div>
        </MotionLab>

        <MotionLab
          title="Radio Group"
          description="Full RadioGroupCard responds to press-lift, magnetic drag, and pointer-following frosted sheen."
          spring="gentle"
        >
          <RadioGroup
            value={plan}
            onValueChange={(v) => setPlan(String(v))}
            className="w-full max-w-xs"
          >
            {[
              {
                value: "gentle",
                label: "Gentle",
                hint: "Silky unhurried Liquid Glass bounce",
              },
              {
                value: "velvet",
                label: "Velvet",
                hint: "Balanced elastic & restrained feel",
              },
              {
                value: "snappy",
                label: "Snappy",
                hint: "Quick tactile response with light spring",
              },
            ].map((item) => (
              <RadioGroupCard key={item.value}>
                <RadioGroupItem value={item.value} className="mt-0.5" />
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium leading-none">
                    {item.label}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {item.hint}
                  </span>
                </div>
              </RadioGroupCard>
            ))}
          </RadioGroup>
        </MotionLab>
      </div>

      {/* 4. Toggle & ToggleGroup */}
      <div id="demo-toggle" className="scroll-mt-20">
        <MotionLab
          title="Toggle & ToggleGroup"
          description="Shared layoutId pill for single-select; Liquid Glass press-lift, drag & sheen for multiple and standalone."
          spring="gentle"
        >
          <div className="flex flex-wrap items-center justify-center gap-8">
            <div className="flex flex-col items-center gap-2">
              <span className="text-xs text-muted-foreground">
                Single (shared layoutId)
              </span>
              <ToggleGroup
                value={alignment}
                onValueChange={(v) => {
                  if (v.length > 0) setAlignment(v)
                }}
                variant="outline"
                spacing={0}
              >
                <ToggleGroupItem value="left" aria-label="Align left">
                  <AlignLeftIcon />
                </ToggleGroupItem>
                <ToggleGroupItem value="center" aria-label="Align center">
                  <AlignCenterIcon />
                </ToggleGroupItem>
                <ToggleGroupItem value="right" aria-label="Align right">
                  <AlignRightIcon />
                </ToggleGroupItem>
              </ToggleGroup>
            </div>

            <div className="flex flex-col items-center gap-2">
              <span className="text-xs text-muted-foreground">
                Multiple (Liquid lift + drag)
              </span>
              <ToggleGroup
                multiple
                value={formats}
                onValueChange={setFormats}
                variant="outline"
                spacing={2}
              >
                <ToggleGroupItem value="bold" aria-label="Toggle bold">
                  <BoldIcon />
                </ToggleGroupItem>
                <ToggleGroupItem value="italic" aria-label="Toggle italic">
                  <ItalicIcon />
                </ToggleGroupItem>
                <ToggleGroupItem
                  value="underline"
                  aria-label="Toggle underline"
                >
                  <UnderlineIcon />
                </ToggleGroupItem>
              </ToggleGroup>
            </div>

            <div className="flex flex-col items-center gap-2">
              <span className="text-xs text-muted-foreground">
                Standalone (Liquid lift + drag)
              </span>
              <Toggle variant="outline" aria-label="Toggle bookmark">
                <BookmarkIcon />
                Save
              </Toggle>
            </div>
          </div>
        </MotionLab>
      </div>

      {/* 5. Slider */}
      <div id="demo-slider" className="scroll-mt-20">
        <MotionLab
          title="Slider"
          description="Steady track with liquid-deformable thumb (stretches with drag velocity + elastic overshoot) and floating value bubble."
          spring="gentle"
        >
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
        </MotionLab>
      </div>

      {/* 6. Input & Textarea */}
      <div id="demo-input" className="scroll-mt-20">
        <MotionLab
          title="Input & Textarea"
          description="Subtle elastic pop-up on click that springs back to rest, plus restrained horizontal shake on aria-invalid."
          spring="gentle"
        >
          <div className="flex w-full max-w-md flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="demo-email"
                className="text-xs font-medium text-foreground"
              >
                Email
              </label>
              <Input
                id="demo-email"
                type="email"
                placeholder="you@velvet-ui.dev"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (invalid) setInvalid(false)
                }}
                aria-invalid={invalid || undefined}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="demo-bio"
                className="text-xs font-medium text-foreground"
              >
                Notes
              </label>
              <Textarea
                id="demo-bio"
                placeholder="Click to feel the subtle elastic pop..."
                value={bio}
                onChange={(e) => {
                  setBio(e.target.value)
                  if (invalid) setInvalid(false)
                }}
                aria-invalid={invalid || undefined}
              />
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="text-xs text-muted-foreground">
                {invalid
                  ? "Validation error triggered (aria-invalid)"
                  : "Click an input to feel the pop, or trigger error shake"}
              </span>
              <Button
                size="sm"
                variant={invalid ? "secondary" : "outline"}
                onClick={() => setInvalid((prev) => !prev)}
              >
                {invalid ? "Clear Error" : "Trigger Error"}
              </Button>
            </div>
          </div>
        </MotionLab>
      </div>

      {/* 7. Badge & Progress */}
      <div
        id="demo-feedback"
        className="grid scroll-mt-20 grid-cols-1 gap-8 lg:grid-cols-2"
      >
        <MotionLab
          title="Badge"
          description="Layout-aware Q-elastic insertion: new badges pop into place and gently nudge existing neighbors."
          spring="gentle"
        >
          <div className="flex w-full max-w-sm flex-col items-center gap-5">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Badge>Default</Badge>
              <Badge variant="secondary">Secondary</Badge>
              <Badge variant="outline">Outline</Badge>
              <Badge variant="destructive">Destructive</Badge>
              <Badge variant="ghost">Ghost</Badge>
            </div>

            <div className="flex w-full flex-col items-center gap-3 border-t border-border pt-4">
              <div className="flex min-h-7 flex-wrap items-center justify-center gap-1.5">
                <AnimatePresence mode="popLayout">
                  {tags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                      onClick={() =>
                        setTags((prev) => prev.filter((t) => t !== tag))
                      }
                      className="cursor-pointer pr-1.5"
                    >
                      {tag}
                      <XIcon data-icon="inline-end" />
                    </Badge>
                  ))}
                </AnimatePresence>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() => {
                    setTags((prev) => [`New ${tagCounter}`, ...prev])
                    setTagCounter((c) => c + 1)
                  }}
                >
                  <PlusIcon data-icon="inline-start" />
                  Insert at start
                </Button>
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() => {
                    setTags((prev) => [...prev, `Tag ${tagCounter}`])
                    setTagCounter((c) => c + 1)
                  }}
                >
                  <PlusIcon data-icon="inline-start" />
                  Append
                </Button>
              </div>
            </div>
          </div>
        </MotionLab>

        <MotionLab
          title="Progress"
          description="Gentle spring momentum on value jumps + clean indeterminate-to-determinate transition."
          spring="gentle"
        >
          <div className="flex w-full max-w-sm flex-col gap-5">
            <Progress value={progress}>
              <ProgressLabel>
                {progress === null ? "Syncing..." : "Upload progress"}
              </ProgressLabel>
              <ProgressValue />
            </Progress>

            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {[15, 45, 80, 100].map((v) => (
                <Button
                  key={v}
                  size="xs"
                  variant={progress === v ? "default" : "outline"}
                  onClick={() => setProgress(v)}
                >
                  {v}%
                </Button>
              ))}
              <Button
                size="xs"
                variant="outline"
                onClick={() => setProgress(Math.floor(Math.random() * 101))}
              >
                <ShuffleIcon data-icon="inline-start" />
                Random
              </Button>
              <Button
                size="xs"
                variant={progress === null ? "default" : "outline"}
                onClick={() => setProgress((prev) => (prev === null ? 62 : null))}
              >
                Indeterminate
              </Button>
            </div>
          </div>
        </MotionLab>
      </div>

      {/* 8. Skeleton & Spinner */}
      <div id="demo-loading" className="scroll-mt-20">
        <MotionLab
          title="Skeleton & Spinner"
          description="Directional Velvet shimmer wave (instead of abrupt pulse) + spring-in continuous spinner."
          spring="micro"
        >
          <div className="flex w-full max-w-lg flex-col items-center gap-6 sm:flex-row sm:justify-between">
            <div className="flex w-full max-w-xs items-center gap-3.5 rounded-2xl border border-border bg-background/80 p-4">
              <Skeleton className="size-11 shrink-0 rounded-full" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-3.5 w-3/4 rounded-full" />
                <Skeleton className="h-3 w-1/2 rounded-full" />
              </div>
            </div>

            <div className="flex items-center gap-5">
              <div className="flex flex-col items-center gap-1.5">
                <Spinner className="size-3.5" />
                <span className="font-mono text-[10px] text-muted-foreground">
                  sm
                </span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <Spinner className="size-5" />
                <span className="font-mono text-[10px] text-muted-foreground">
                  md
                </span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <Spinner className="size-7" />
                <span className="font-mono text-[10px] text-muted-foreground">
                  lg
                </span>
              </div>
            </div>
          </div>
        </MotionLab>
      </div>
    </div>
  )
}
