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

import type { Phase2Slug } from "@/data/components-phase2"
import { COMPONENT_PHASE_MAP, type ComponentSlug } from "@/data/docs-nav"
import {
  ComponentExampleDemoPhase2,
  ComponentPrimaryDemoPhase2,
} from "@/components/docs/component-demos-phase2"
import {
  ComponentExampleDemoPhase3,
  ComponentPrimaryDemoPhase3,
} from "@/components/docs/component-demos-phase3"
import {
  ComponentExampleDemoPhase4,
  ComponentPrimaryDemoPhase4,
} from "@/components/docs/component-demos-phase4"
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

/* ---------- Individual Interactive Demos ---------- */

function BadgePrimaryDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Badge>Default</Badge>
      <Badge variant="secondary">Secondary</Badge>
      <Badge variant="outline">Outline</Badge>
      <Badge variant="destructive">Destructive</Badge>
      <Badge variant="ghost">Ghost</Badge>
    </div>
  )
}

function BadgeTagsDemo() {
  const [tags, setTags] = React.useState([
    "Production",
    "API v2",
    "Billing",
    "Security",
  ])
  const [count, setCount] = React.useState(1)

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4">
      <div className="flex min-h-7 flex-wrap items-center justify-center gap-1.5">
        <AnimatePresence mode="popLayout">
          {tags.map((tag) => (
            <Badge
              key={tag}
              variant="secondary"
              onClick={() => setTags((prev) => prev.filter((t) => t !== tag))}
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
            setTags((prev) => [`New ${count}`, ...prev])
            setCount((c) => c + 1)
          }}
        >
          <PlusIcon data-icon="inline-start" />
          Insert at start
        </Button>
        <Button
          size="xs"
          variant="outline"
          onClick={() => {
            setTags((prev) => [...prev, `Tag ${count}`])
            setCount((c) => c + 1)
          }}
        >
          <PlusIcon data-icon="inline-start" />
          Append
        </Button>
      </div>
    </div>
  )
}

function ButtonPrimaryDemo() {
  return (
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
  )
}

function ButtonSizesDemo() {
  return (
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
    </div>
  )
}

function ButtonLoadingDemo() {
  const [submitting, setSubmitting] = React.useState(false)

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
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
  )
}

function CheckboxPrimaryDemo() {
  const [checks, setChecks] = React.useState({
    motion: true,
    reduced: true,
    haptics: false,
  })
  const count = Object.values(checks).filter(Boolean).length
  const allChecked = count === 3
  const someChecked = count > 0 && !allChecked

  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <label className="flex cursor-pointer items-center gap-2.5 border-b border-border pb-2.5 text-sm font-medium">
        <Checkbox
          checked={allChecked}
          indeterminate={someChecked}
          onCheckedChange={(checked) =>
            setChecks({ motion: checked, reduced: checked, haptics: checked })
          }
        />
        <span>Select all preferences</span>
      </label>

      <label className="flex cursor-pointer items-center gap-2.5 pl-4 text-sm">
        <Checkbox
          checked={checks.motion}
          onCheckedChange={(v) => setChecks((p) => ({ ...p, motion: v }))}
        />
        <span>Deployment status alerts</span>
      </label>

      <label className="flex cursor-pointer items-center gap-2.5 pl-4 text-sm">
        <Checkbox
          checked={checks.reduced}
          onCheckedChange={(v) => setChecks((p) => ({ ...p, reduced: v }))}
        />
        <span>Weekly usage summary</span>
      </label>

      <label className="flex cursor-pointer items-center gap-2.5 pl-4 text-sm">
        <Checkbox
          checked={checks.haptics}
          onCheckedChange={(v) => setChecks((p) => ({ ...p, haptics: v }))}
        />
        <span>Security &amp; audit logs</span>
      </label>
    </div>
  )
}

function CheckboxStatesDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <Checkbox defaultChecked />
        <span>Checked</span>
      </label>
      <label className="flex cursor-not-allowed items-center gap-2 text-sm text-muted-foreground">
        <Checkbox disabled defaultChecked />
        <span>Disabled</span>
      </label>
      <label className="flex cursor-pointer items-center gap-2 text-sm text-destructive">
        <Checkbox aria-invalid="true" />
        <span>Invalid</span>
      </label>
    </div>
  )
}

function InputPrimaryDemo() {
  const [email, setEmail] = React.useState("")
  const [invalid, setInvalid] = React.useState(false)

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="doc-email" className="text-xs font-medium">
          Email
        </label>
        <Input
          id="doc-email"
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
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">
          {invalid ? "Invalid email address" : "Try clicking or triggering error"}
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
  )
}

function InputDisabledDemo() {
  return (
    <div className="w-full max-w-sm">
      <Input disabled placeholder="Disabled input" />
    </div>
  )
}

function ProgressPrimaryDemo() {
  const [progress, setProgress] = React.useState<number | null>(62)

  return (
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
  )
}

function RadioGroupPrimaryDemo() {
  const [plan, setPlan] = React.useState("pro")

  return (
    <RadioGroup
      value={plan}
      onValueChange={(v) => setPlan(String(v))}
      className="w-full max-w-xs"
    >
      {[
        {
          value: "starter",
          label: "Starter · $19/mo",
          hint: "Up to 5 team members and 100 GB bandwidth",
        },
        {
          value: "pro",
          label: "Pro · $49/mo",
          hint: "Unlimited projects, previews, and analytics",
        },
        {
          value: "enterprise",
          label: "Enterprise · Custom",
          hint: "Dedicated clusters, SAML SSO, and SLA",
        },
      ].map((item) => (
        <RadioGroupCard key={item.value}>
          <RadioGroupItem value={item.value} className="mt-0.5" />
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-medium leading-none">
              {item.label}
            </span>
            <span className="text-xs text-muted-foreground">{item.hint}</span>
          </div>
        </RadioGroupCard>
      ))}
    </RadioGroup>
  )
}

function RadioGroupCompactDemo() {
  return (
    <RadioGroup defaultValue="comfortable" className="w-fit">
      <label className="flex cursor-pointer items-center gap-2.5 text-sm">
        <RadioGroupItem value="default" />
        <span>Default</span>
      </label>
      <label className="flex cursor-pointer items-center gap-2.5 text-sm">
        <RadioGroupItem value="comfortable" />
        <span>Comfortable</span>
      </label>
      <label className="flex cursor-pointer items-center gap-2.5 text-sm">
        <RadioGroupItem value="compact" />
        <span>Compact</span>
      </label>
    </RadioGroup>
  )
}

function SkeletonPrimaryDemo() {
  return (
    <div className="flex w-full max-w-xs items-center gap-3.5 rounded-2xl border border-border bg-background/80 p-4">
      <Skeleton className="size-11 shrink-0 rounded-full" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-3.5 w-3/4 rounded-full" />
        <Skeleton className="h-3 w-1/2 rounded-full" />
      </div>
    </div>
  )
}

function SkeletonCardDemo() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <Skeleton className="h-32 w-full rounded-2xl" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-5/6 rounded-full" />
        <Skeleton className="h-3.5 w-2/3 rounded-full" />
      </div>
    </div>
  )
}

function SliderPrimaryDemo() {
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

function SpinnerPrimaryDemo() {
  return (
    <div className="flex items-center gap-6">
      <div className="flex flex-col items-center gap-1.5">
        <Spinner className="size-3.5" />
        <span className="font-mono text-[10px] text-muted-foreground">sm</span>
      </div>
      <div className="flex flex-col items-center gap-1.5">
        <Spinner className="size-5" />
        <span className="font-mono text-[10px] text-muted-foreground">md</span>
      </div>
      <div className="flex flex-col items-center gap-1.5">
        <Spinner className="size-7" />
        <span className="font-mono text-[10px] text-muted-foreground">lg</span>
      </div>
    </div>
  )
}

function SpinnerInlineDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <Button variant="outline" disabled>
        <Spinner />
        Deploying...
      </Button>
      <Badge variant="secondary">
        <Spinner className="size-3" />
        Syncing
      </Badge>
    </div>
  )
}

function SwitchPrimaryDemo() {
  const [notifications, setNotifications] = React.useState(true)
  const [compact, setCompact] = React.useState(false)

  return (
    <div className="flex flex-wrap items-center justify-center gap-8 select-none">
      <label className="flex cursor-pointer items-center gap-3 text-sm font-medium">
        <Switch checked={notifications} onCheckedChange={setNotifications} />
        <span>Drag or Click ({notifications ? "On" : "Off"})</span>
      </label>

      <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium">
        <Switch size="sm" checked={compact} onCheckedChange={setCompact} />
        <span>Small ({compact ? "On" : "Off"})</span>
      </label>

      <label className="flex cursor-not-allowed items-center gap-3 text-sm text-muted-foreground">
        <Switch disabled defaultChecked />
        <span>Disabled</span>
      </label>
    </div>
  )
}

function TextareaPrimaryDemo() {
  const [bio, setBio] = React.useState("")
  const [invalid, setInvalid] = React.useState(false)

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="doc-notes" className="text-xs font-medium">
          Notes
        </label>
        <Textarea
          id="doc-notes"
          placeholder="Click to feel the subtle elastic pop..."
          value={bio}
          onChange={(e) => {
            setBio(e.target.value)
            if (invalid) setInvalid(false)
          }}
          aria-invalid={invalid || undefined}
        />
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">
          {invalid
            ? "Please enter a valid note"
            : "Click or trigger validation shake"}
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
  )
}

function TogglePrimaryDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Toggle variant="outline" aria-label="Toggle bookmark">
        <BookmarkIcon />
        Save
      </Toggle>
      <Toggle aria-label="Toggle bold">
        <BoldIcon />
      </Toggle>
      <Toggle variant="outline" size="sm" aria-label="Toggle italic">
        <ItalicIcon />
        Italic
      </Toggle>
      <Toggle variant="outline" disabled aria-label="Disabled toggle">
        Disabled
      </Toggle>
    </div>
  )
}

function ToggleGroupPrimaryDemo() {
  const [alignment, setAlignment] = React.useState<string[]>(["left"])
  const [formats, setFormats] = React.useState<string[]>(["bold"])

  return (
    <div className="flex flex-wrap items-center justify-center gap-8">
      <div className="flex flex-col items-center gap-2">
        <span className="text-xs text-muted-foreground">
          Text Alignment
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
          Text Formatting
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
          <ToggleGroupItem value="underline" aria-label="Toggle underline">
            <UnderlineIcon />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
    </div>
  )
}

/* ---------- Lookup Renderers ---------- */

export function ComponentPrimaryDemo({ slug }: { slug: ComponentSlug }) {
  switch (slug) {
    case "badge":
      return <BadgePrimaryDemo />
    case "button":
      return <ButtonPrimaryDemo />
    case "checkbox":
      return <CheckboxPrimaryDemo />
    case "input":
      return <InputPrimaryDemo />
    case "progress":
      return <ProgressPrimaryDemo />
    case "radio-group":
      return <RadioGroupPrimaryDemo />
    case "skeleton":
      return <SkeletonPrimaryDemo />
    case "slider":
      return <SliderPrimaryDemo />
    case "spinner":
      return <SpinnerPrimaryDemo />
    case "switch":
      return <SwitchPrimaryDemo />
    case "textarea":
      return <TextareaPrimaryDemo />
    case "toggle":
      return <TogglePrimaryDemo />
    case "toggle-group":
      return <ToggleGroupPrimaryDemo />
    default: {
      const phase = COMPONENT_PHASE_MAP[slug]
      if (phase === 2) return <ComponentPrimaryDemoPhase2 slug={slug as Phase2Slug} />
      if (phase === 3) return <ComponentPrimaryDemoPhase3 slug={slug} />
      return <ComponentPrimaryDemoPhase4 slug={slug} />
    }
  }
}

export function ComponentExampleDemo({ exampleId }: { exampleId: string }) {
  switch (exampleId) {
    case "badge-tags":
      return <BadgeTagsDemo />
    case "button-sizes":
      return <ButtonSizesDemo />
    case "button-loading":
      return <ButtonLoadingDemo />
    case "checkbox-states":
      return <CheckboxStatesDemo />
    case "input-disabled":
      return <InputDisabledDemo />
    case "radio-inline":
      return <RadioGroupCompactDemo />
    case "skeleton-card":
      return <SkeletonCardDemo />
    case "spinner-button":
      return <SpinnerInlineDemo />
    case "tabs-line":
      return <ComponentExampleDemoPhase3 exampleId={exampleId} />
    case "chart-area":
    case "chart-line":
      return <ComponentExampleDemoPhase4 exampleId={exampleId} />
    default:
      return <ComponentExampleDemoPhase2 exampleId={exampleId} />
  }
}
