import type { ComponentSlug } from "@/data/docs-nav"
import { PHASE2_COMPONENT_DOCS } from "@/data/components-phase2"
import { PHASE3_COMPONENT_DOCS } from "@/data/components-phase3"
import { PHASE4_COMPONENT_DOCS } from "@/data/components-phase4"
import type { PropDoc } from "@/components/docs/props-table"
import type { VelvetSpringName } from "@/lib/motion"

export interface ComponentExampleDoc {
  id: string
  title: string
  description: string
  code: string
}

export interface ComponentDoc {
  slug: ComponentSlug
  title: string
  description: string
  spring: VelvetSpringName
  dependencies: string[]
  registryUrl: string
  sourcePath: string
  usageImport: string
  usageCode: string
  previewTitle: string
  previewDescription: string
  previewCode: string
  examples: ComponentExampleDoc[]
  props: PropDoc[]
}

const REGISTRY_BASE = "https://velvet.shishishi.cc/r"

export const COMPONENT_DOCS: Record<ComponentSlug, ComponentDoc> = {
  badge: {
    slug: "badge",
    title: "Badge",
    description:
      "Layout-aware animated badge with crisp spring entrance, exit, and optional interactive press.",
    spring: "gentle",
    dependencies: ["@base-ui/react", "class-variance-authority", "motion"],
    registryUrl: `${REGISTRY_BASE}/badge.json`,
    sourcePath: "src/components/ui/badge.tsx",
    usageImport: `import { Badge } from "@/components/ui/badge"`,
    usageCode: `<Badge variant="secondary">Velvet UI</Badge>`,
    previewTitle: "Badge Variants",
    previewDescription:
      "Frosted glass variants with gentle spring mount animation.",
    previewCode: `import { Badge } from "@/components/ui/badge"

export function BadgeDemo() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge>Default</Badge>
      <Badge variant="secondary">Secondary</Badge>
      <Badge variant="outline">Outline</Badge>
      <Badge variant="destructive">Destructive</Badge>
      <Badge variant="ghost">Ghost</Badge>
    </div>
  )
}`,
    examples: [
      {
        id: "badge-tags",
        title: "Layout-Aware Tag List",
        description:
          "Wrap dynamic badges in AnimatePresence mode='popLayout' so newly inserted or removed tags smoothly nudge neighbors.",
        code: `"use client"

import * as React from "react"
import { PlusIcon, XIcon } from "lucide-react"
import { AnimatePresence } from "motion/react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

export function BadgeTagsDemo() {
  const [tags, setTags] = React.useState([
    "Production",
    "API v2",
    "Billing",
    "Security",
  ])
  const [count, setCount] = React.useState(1)

  return (
    <div className="flex flex-col items-center gap-4">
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
      <div className="flex items-center gap-2">
        <Button
          size="xs"
          variant="outline"
          onClick={() => {
            setTags((prev) => [\`New \${count}\`, ...prev])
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
            setTags((prev) => [...prev, \`Tag \${count}\`])
            setCount((c) => c + 1)
          }}
        >
          <PlusIcon data-icon="inline-start" />
          Append
        </Button>
      </div>
    </div>
  )
}`,
      },
    ],
    props: [
      {
        name: "variant",
        type: `"default" | "secondary" | "destructive" | "outline" | "ghost" | "link"`,
        defaultValue: `"default"`,
        description: "Visual style variant of the badge.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables layout, entrance/exit, and tap spring animations.",
      },
      {
        name: "render",
        type: "useRender.RenderProp",
        defaultValue: "undefined",
        description: "Base UI render prop to compose with another element (e.g. a link).",
      },
    ],
  },

  button: {
    slug: "button",
    title: "Button",
    description:
      "Liquid frosted glass button with press-to-lift scaling, magnetic drag, and pointer-following sheen.",
    spring: "gentle",
    dependencies: ["@base-ui/react", "class-variance-authority", "motion"],
    registryUrl: `${REGISTRY_BASE}/button.json`,
    sourcePath: "src/components/ui/button.tsx",
    usageImport: `import { Button } from "@/components/ui/button"`,
    usageCode: `<Button variant="outline">Button</Button>`,
    previewTitle: "Button Variants",
    previewDescription:
      "Press and hold to feel the subtle tactile lift, bounded magnetic drag, and pointer-following frosted sheen.",
    previewCode: `import { ArrowRightIcon, Trash2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"

export function ButtonDemo() {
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
}`,
    examples: [
      {
        id: "button-sizes",
        title: "Sizes & Icon Buttons",
        description:
          "Compact sizes automatically tune lift scale and sheen radius for crisp tactile balance.",
        code: `import { CheckIcon, PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

export function ButtonSizesDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button size="xs" variant="outline">XS</Button>
      <Button size="sm" variant="outline">Small</Button>
      <Button size="default" variant="outline">Default</Button>
      <Button size="lg" variant="outline">Large</Button>
      <Button size="icon" variant="outline" aria-label="Add">
        <PlusIcon />
      </Button>
      <Button size="icon-sm" variant="secondary" aria-label="Confirm">
        <CheckIcon />
      </Button>
    </div>
  )
}`,
      },
      {
        id: "button-loading",
        title: "Loading & Disabled States",
        description:
          "Pair Button with Spinner for smooth async feedback; motion disables automatically when disabled.",
        code: `"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

export function ButtonLoadingDemo() {
  const [submitting, setSubmitting] = React.useState(false)

  return (
    <div className="flex flex-wrap items-center gap-3">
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
}`,
      },
    ],
    props: [
      {
        name: "variant",
        type: `"default" | "outline" | "secondary" | "ghost" | "destructive" | "link"`,
        defaultValue: `"default"`,
        description: "Visual appearance of the button.",
      },
      {
        name: "size",
        type: `"default" | "xs" | "sm" | "lg" | "icon" | "icon-xs" | "icon-sm" | "icon-lg"`,
        defaultValue: `"default"`,
        description: "Controls height, padding, and icon sizing.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables tactile press, drag, and sheen interactions.",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "Disables pointer interaction and motion effects.",
      },
    ],
  },

  checkbox: {
    slug: "checkbox",
    title: "Checkbox",
    description:
      "Animated Base UI checkbox with left-to-right SVG path drawing and seamless indeterminate morphing.",
    spring: "gentle",
    dependencies: ["@base-ui/react", "motion"],
    registryUrl: `${REGISTRY_BASE}/checkbox.json`,
    sourcePath: "src/components/ui/checkbox.tsx",
    usageImport: `import { Checkbox } from "@/components/ui/checkbox"`,
    usageCode: `<Checkbox defaultChecked />`,
    previewTitle: "Indeterminate & Group Selection",
    previewDescription:
      "Toggle individual items or the parent checkbox to watch the SVG path morph smoothly between (−) and (✓).",
    previewCode: `"use client"

import * as React from "react"

import { Checkbox } from "@/components/ui/checkbox"

export function CheckboxDemo() {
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
      <label
        className="flex cursor-pointer items-center gap-2.5 border-b border-border pb-2.5 text-sm font-medium"
      >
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
        <span>Q-elastic spring physics</span>
      </label>

      <label className="flex cursor-pointer items-center gap-2.5 pl-4 text-sm">
        <Checkbox
          checked={checks.reduced}
          onCheckedChange={(v) => setChecks((p) => ({ ...p, reduced: v }))}
        />
        <span>Frosted glass sheen</span>
      </label>

      <label className="flex cursor-pointer items-center gap-2.5 pl-4 text-sm">
        <Checkbox
          checked={checks.haptics}
          onCheckedChange={(v) => setChecks((p) => ({ ...p, haptics: v }))}
        />
        <span>Pointer-follow magnetism</span>
      </label>
    </div>
  )
}`,
    examples: [
      {
        id: "checkbox-states",
        title: "Disabled & Invalid States",
        description: "Supports disabled and aria-invalid accessibility states out of the box.",
        code: `import { Checkbox } from "@/components/ui/checkbox"

export function CheckboxStatesDemo() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <Checkbox defaultChecked />
        <span>Checked</span>
      </label>
      <label
        className="flex cursor-not-allowed items-center gap-2 text-sm text-muted-foreground"
      >
        <Checkbox disabled defaultChecked />
        <span>Disabled</span>
      </label>
      <label className="flex cursor-pointer items-center gap-2 text-sm text-destructive">
        <Checkbox aria-invalid="true" />
        <span>Invalid</span>
      </label>
    </div>
  )
}`,
      },
    ],
    props: [
      {
        name: "checked",
        type: "boolean",
        defaultValue: "undefined",
        description: "Controlled checked state of the checkbox.",
      },
      {
        name: "defaultChecked",
        type: "boolean",
        defaultValue: "false",
        description: "Initial uncontrolled checked state.",
      },
      {
        name: "indeterminate",
        type: "boolean",
        defaultValue: "false",
        description: "Displays the morphing indeterminate dash indicator.",
      },
      {
        name: "onCheckedChange",
        type: "(checked: boolean, details) => void",
        defaultValue: "undefined",
        description: "Callback fired when checked state changes.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables tap scale and SVG path spring animations.",
      },
    ],
  },

  input: {
    slug: "input",
    title: "Input",
    description:
      "Frosted glass text input with subtle elastic click pop and restrained horizontal shake on validation errors.",
    spring: "gentle",
    dependencies: ["@base-ui/react", "motion"],
    registryUrl: `${REGISTRY_BASE}/input.json`,
    sourcePath: "src/components/ui/input.tsx",
    usageImport: `import { Input } from "@/components/ui/input"`,
    usageCode: `<Input type="email" placeholder="you@velvet-ui.dev" />`,
    previewTitle: "Input with Validation Shake",
    previewDescription:
      "Click the input to feel the gentle elastic pop, or toggle the error state to trigger the horizontal shake.",
    previewCode: `"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function InputDemo() {
  const [email, setEmail] = React.useState("")
  const [invalid, setInvalid] = React.useState(false)

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="email-demo" className="text-xs font-medium">
          Email
        </label>
        <Input
          id="email-demo"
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
          {invalid
            ? "Invalid email address"
            : "Try clicking or triggering error"}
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
}`,
    examples: [
      {
        id: "input-disabled",
        title: "Disabled State",
        description: "Disabled inputs automatically disable click pulse and error shake.",
        code: `import { Input } from "@/components/ui/input"

export function InputDisabledDemo() {
  return (
    <div className="w-full max-w-sm">
      <Input disabled placeholder="Disabled input" />
    </div>
  )
}`,
      },
    ],
    props: [
      {
        name: "type",
        type: "React.HTMLInputTypeAttribute",
        defaultValue: `"text"`,
        description: "Standard HTML input type.",
      },
      {
        name: "aria-invalid",
        type: `boolean | "true" | "false"`,
        defaultValue: "undefined",
        description: "Triggers the restrained horizontal shake animation when transitioning to true.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables click pulse and invalid shake animations.",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "Disables the input and suppresses motion.",
      },
    ],
  },

  progress: {
    slug: "progress",
    title: "Progress",
    description:
      "Animated Base UI progress bar with gentle spring momentum on value jumps and smooth indeterminate glide.",
    spring: "gentle",
    dependencies: ["@base-ui/react", "motion"],
    registryUrl: `${REGISTRY_BASE}/progress.json`,
    sourcePath: "src/components/ui/progress.tsx",
    usageImport: `import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress"`,
    usageCode: `<Progress value={62}>
  <ProgressLabel>Upload progress</ProgressLabel>
  <ProgressValue />
</Progress>`,
    previewTitle: "Interactive Progress & Indeterminate",
    previewDescription:
      "Jump between values to observe spring momentum, or switch to indeterminate mode (value={null}).",
    previewCode: `"use client"

import * as React from "react"
import { ShuffleIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress"

export function ProgressDemo() {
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
}`,
    examples: [],
    props: [
      {
        name: "value",
        type: "number | null",
        defaultValue: "undefined",
        description: "Current progress value. Pass null for indeterminate gliding animation.",
      },
      {
        name: "max",
        type: "number",
        defaultValue: "100",
        description: "Maximum value of the progress bar.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables spring width transitions and indeterminate motion.",
      },
    ],
  },

  "radio-group": {
    slug: "radio-group",
    title: "Radio Group",
    description:
      "Animated Base UI radio group with spring-scaled selection dot and interactive frosted RadioGroupCard.",
    spring: "gentle",
    dependencies: ["@base-ui/react", "motion"],
    registryUrl: `${REGISTRY_BASE}/radio-group.json`,
    sourcePath: "src/components/ui/radio-group.tsx",
    usageImport: `import {
  RadioGroup,
  RadioGroupCard,
  RadioGroupItem,
} from "@/components/ui/radio-group"`,
    usageCode: `<RadioGroup defaultValue="velvet">
  <RadioGroupCard>
    <RadioGroupItem value="velvet" />
    <span>Velvet</span>
  </RadioGroupCard>
</RadioGroup>`,
    previewTitle: "Interactive Radio Cards",
    previewDescription:
      "Full RadioGroupCard responds to press-lift, magnetic drag, and pointer-following frosted sheen.",
    previewCode: `"use client"

import * as React from "react"

import {
  RadioGroup,
  RadioGroupCard,
  RadioGroupItem,
} from "@/components/ui/radio-group"

export function RadioGroupDemo() {
  const [plan, setPlan] = React.useState("velvet")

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
          hint: "Up to 5 seats and 100 GB bandwidth",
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
            <span className="text-sm font-medium leading-none">{item.label}</span>
            <span className="text-xs text-muted-foreground">{item.hint}</span>
          </div>
        </RadioGroupCard>
      ))}
    </RadioGroup>
  )
}`,
    examples: [
      {
        id: "radio-inline",
        title: "Compact Radio Items",
        description: "Use RadioGroupItem directly inside plain labels for minimal forms.",
        code: `import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

export function RadioGroupCompactDemo() {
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
}`,
      },
    ],
    props: [
      {
        name: "value",
        type: "unknown",
        defaultValue: "undefined",
        description: "Controlled selected value of the RadioGroup.",
      },
      {
        name: "defaultValue",
        type: "unknown",
        defaultValue: "undefined",
        description: "Initial uncontrolled selected value.",
      },
      {
        name: "onValueChange",
        type: "(value: unknown, details) => void",
        defaultValue: "undefined",
        description: "Callback invoked when selection changes.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Available on RadioGroupItem and RadioGroupCard to disable spring animations.",
      },
    ],
  },

  skeleton: {
    slug: "skeleton",
    title: "Skeleton",
    description:
      "Animated placeholder with a directional Velvet shimmer wave instead of an abrupt opacity pulse.",
    spring: "micro",
    dependencies: ["motion"],
    registryUrl: `${REGISTRY_BASE}/skeleton.json`,
    sourcePath: "src/components/ui/skeleton.tsx",
    usageImport: `import { Skeleton } from "@/components/ui/skeleton"`,
    usageCode: `<Skeleton className="h-4 w-48 rounded-full" />`,
    previewTitle: "Profile Card Skeleton",
    previewDescription:
      "Directional shimmer glides across placeholders and respects VelvetMotionProvider timeScale.",
    previewCode: `import { Skeleton } from "@/components/ui/skeleton"

export function SkeletonDemo() {
  return (
    <div
      className="flex w-full max-w-xs items-center gap-3.5 rounded-2xl border bg-background/80 p-4"
    >
      <Skeleton className="size-11 shrink-0 rounded-full" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-3.5 w-3/4 rounded-full" />
        <Skeleton className="h-3 w-1/2 rounded-full" />
      </div>
    </div>
  )
}`,
    examples: [
      {
        id: "skeleton-card",
        title: "Media Card Placeholder",
        description: "Compose rounded blocks to match card layouts while loading.",
        code: `import { Skeleton } from "@/components/ui/skeleton"

export function SkeletonCardDemo() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <Skeleton className="h-32 w-full rounded-2xl" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-5/6 rounded-full" />
        <Skeleton className="h-3.5 w-2/3 rounded-full" />
      </div>
    </div>
  )
}`,
      },
    ],
    props: [
      {
        name: "className",
        type: "string",
        defaultValue: "undefined",
        description: "Controls dimensions and border radius of the skeleton block.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Renders a static muted surface without the shimmer sweep.",
      },
    ],
  },

  slider: {
    slug: "slider",
    title: "Slider",
    description:
      "Steady track with a liquid-deformable thumb that stretches with drag velocity and displays a floating frosted value bubble.",
    spring: "gentle",
    dependencies: ["@base-ui/react", "motion"],
    registryUrl: `${REGISTRY_BASE}/slider.json`,
    sourcePath: "src/components/ui/slider.tsx",
    usageImport: `import { Slider } from "@/components/ui/slider"`,
    usageCode: `<Slider defaultValue={50} max={100} step={1} />`,
    previewTitle: "Single & Range Sliders",
    previewDescription:
      "Drag quickly across the track to see the thumb stretch with velocity and spring back on release.",
    previewCode: `"use client"

import * as React from "react"

import { Slider } from "@/components/ui/slider"

export function SliderDemo() {
  const [volume, setVolume] = React.useState(64)
  const [range, setRange] = React.useState<number[]>([25, 78])

  return (
    <div className="flex w-full max-w-md flex-col gap-8 pt-4">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium">Volume</span>
          <span className="font-mono text-muted-foreground tabular-nums">
            {volume}%
          </span>
        </div>
        <Slider
          value={volume}
          onValueChange={(v) => setVolume(v as number)}
          formatValue={(v) => \`\${v}%\`}
          max={100}
          step={1}
        />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium">Price Range</span>
          <span className="font-mono text-muted-foreground tabular-nums">
            \${range[0]} – \${range[1]}
          </span>
        </div>
        <Slider
          value={range}
          onValueChange={(v) => setRange(v as number[])}
          formatValue={(v) => \`$\${v}\`}
          max={100}
          step={1}
        />
      </div>
    </div>
  )
}`,
    examples: [],
    props: [
      {
        name: "value",
        type: "number | number[]",
        defaultValue: "undefined",
        description: "Controlled value (single number or array for range sliders).",
      },
      {
        name: "defaultValue",
        type: "number | number[]",
        defaultValue: "min",
        description: "Initial uncontrolled slider value.",
      },
      {
        name: "min / max / step",
        type: "number",
        defaultValue: "0 / 100 / 1",
        description: "Numeric bounds and step increment.",
      },
      {
        name: "showValueTooltip",
        type: "boolean",
        defaultValue: "true",
        description: "Shows the floating frosted value bubble above the thumb on hover/drag.",
      },
      {
        name: "formatValue",
        type: "(value: number) => React.ReactNode",
        defaultValue: "undefined",
        description: "Custom formatter for the floating value bubble.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables velocity-based liquid thumb deformation and bubble springs.",
      },
    ],
  },

  spinner: {
    slug: "spinner",
    title: "Spinner",
    description:
      "Animated loading spinner with crisp micro-spring entrance and smooth continuous rotation.",
    spring: "micro",
    dependencies: ["lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/spinner.json`,
    sourcePath: "src/components/ui/spinner.tsx",
    usageImport: `import { Spinner } from "@/components/ui/spinner"`,
    usageCode: `<Spinner />`,
    previewTitle: "Spinner Sizes",
    previewDescription:
      "Resize with Tailwind size utilities; rotation speed scales cleanly with VelvetMotionProvider.",
    previewCode: `import { Spinner } from "@/components/ui/spinner"

export function SpinnerDemo() {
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
}`,
    examples: [
      {
        id: "spinner-button",
        title: "Inside Button & Badge",
        description: "Spinner composes naturally inside buttons and status badges.",
        code: `import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

export function SpinnerInlineDemo() {
  return (
    <div className="flex flex-wrap items-center gap-4">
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
}`,
      },
    ],
    props: [
      {
        name: "className",
        type: "string",
        defaultValue: `"size-4"`,
        description: "Tailwind classes applied to the inner Loader2Icon SVG.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Stops rotation and entrance scale animation.",
      },
    ],
  },

  switch: {
    slug: "switch",
    title: "Switch",
    description:
      "Supports both click and drag-to-toggle with bounded rubber-band overshoot, volumetric thumb pop-up, and Q-elastic settle.",
    spring: "gentle",
    dependencies: ["@base-ui/react", "motion"],
    registryUrl: `${REGISTRY_BASE}/switch.json`,
    sourcePath: "src/components/ui/switch.tsx",
    usageImport: `import { Switch } from "@/components/ui/switch"`,
    usageCode: `<Switch defaultChecked />`,
    previewTitle: "Click or Drag-to-Toggle",
    previewDescription:
      "Click normally OR press and drag the thumb horizontally across the track to toggle.",
    previewCode: `"use client"

import * as React from "react"

import { Switch } from "@/components/ui/switch"

export function SwitchDemo() {
  const [notifications, setNotifications] = React.useState(true)
  const [compact, setCompact] = React.useState(false)

  return (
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
          checked={compact}
          onCheckedChange={setCompact}
        />
        <span>Small ({compact ? "On" : "Off"})</span>
      </label>

      <label
        className="flex cursor-not-allowed items-center gap-3 text-sm text-muted-foreground"
      >
        <Switch disabled defaultChecked />
        <span>Disabled</span>
      </label>
    </div>
  )
}`,
    examples: [],
    props: [
      {
        name: "size",
        type: `"default" | "sm"`,
        defaultValue: `"default"`,
        description: "Controls track and thumb dimensions.",
      },
      {
        name: "checked",
        type: "boolean",
        defaultValue: "undefined",
        description: "Controlled checked state.",
      },
      {
        name: "defaultChecked",
        type: "boolean",
        defaultValue: "false",
        description: "Initial uncontrolled checked state.",
      },
      {
        name: "onCheckedChange",
        type: "(checked: boolean, details) => void",
        defaultValue: "undefined",
        description: "Callback fired when toggled by click or drag.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables spring travel and press stretch animations.",
      },
    ],
  },

  textarea: {
    slug: "textarea",
    title: "Textarea",
    description:
      "Auto-sizing frosted textarea with subtle elastic click pop and restrained horizontal shake on aria-invalid.",
    spring: "gentle",
    dependencies: ["motion"],
    registryUrl: `${REGISTRY_BASE}/textarea.json`,
    sourcePath: "src/components/ui/textarea.tsx",
    usageImport: `import { Textarea } from "@/components/ui/textarea"`,
    usageCode: `<Textarea placeholder="Write a message..." />`,
    previewTitle: "Textarea with Click Pop & Validation Shake",
    previewDescription:
      "Uses CSS field-sizing-content for smooth vertical growth, plus spring click pop and error shake.",
    previewCode: `"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

export function TextareaDemo() {
  const [bio, setBio] = React.useState("")
  const [invalid, setInvalid] = React.useState(false)

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="notes-demo" className="text-xs font-medium">
          Notes
        </label>
        <Textarea
          id="notes-demo"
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
}`,
    examples: [],
    props: [
      {
        name: "aria-invalid",
        type: `boolean | "true" | "false"`,
        defaultValue: "undefined",
        description: "Triggers the restrained horizontal shake animation when set to true.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables click pulse and invalid shake animations.",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "Disables editing and motion effects.",
      },
    ],
  },

  toggle: {
    slug: "toggle",
    title: "Toggle",
    description:
      "Two-state animated Base UI toggle button with tactile press lift, bounded drag, and pointer-following sheen.",
    spring: "gentle",
    dependencies: ["@base-ui/react", "class-variance-authority", "motion"],
    registryUrl: `${REGISTRY_BASE}/toggle.json`,
    sourcePath: "src/components/ui/toggle.tsx",
    usageImport: `import { Toggle } from "@/components/ui/toggle"`,
    usageCode: `<Toggle variant="outline" aria-label="Toggle bookmark">
  <BookmarkIcon />
  Save
</Toggle>`,
    previewTitle: "Standalone Toggle",
    previewDescription:
      "Press and hold to feel the subtle tactile lift and bounded drag across default and outline variants.",
    previewCode: `import { BoldIcon, BookmarkIcon, ItalicIcon } from "lucide-react"

import { Toggle } from "@/components/ui/toggle"

export function ToggleDemo() {
  return (
    <div className="flex flex-wrap items-center gap-3">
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
}`,
    examples: [],
    props: [
      {
        name: "variant",
        type: `"default" | "outline"`,
        defaultValue: `"default"`,
        description: "Visual style variant of the toggle.",
      },
      {
        name: "size",
        type: `"default" | "sm" | "lg"`,
        defaultValue: `"default"`,
        description: "Controls height and horizontal padding.",
      },
      {
        name: "pressed / defaultPressed",
        type: "boolean",
        defaultValue: "undefined",
        description: "Controlled or uncontrolled pressed state.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables tactile lift, drag, and sheen.",
      },
    ],
  },

  "toggle-group": {
    slug: "toggle-group",
    title: "Toggle Group",
    description:
      "Segmented toggle group with a shared layoutId gliding pill for single-select, and individual tactile lift for multi-select.",
    spring: "gentle",
    dependencies: ["@base-ui/react", "class-variance-authority", "motion"],
    registryUrl: `${REGISTRY_BASE}/toggle-group.json`,
    sourcePath: "src/components/ui/toggle-group.tsx",
    usageImport: `import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"`,
    usageCode: `<ToggleGroup defaultValue={["left"]} variant="outline" spacing={0}>
  <ToggleGroupItem value="left" aria-label="Align left">
    <AlignLeftIcon />
  </ToggleGroupItem>
  <ToggleGroupItem value="center" aria-label="Align center">
    <AlignCenterIcon />
  </ToggleGroupItem>
  <ToggleGroupItem value="right" aria-label="Align right">
    <AlignRightIcon />
  </ToggleGroupItem>
</ToggleGroup>`,
    previewTitle: "Single & Multiple Toggle Groups",
    previewDescription:
      "Single-select uses a shared layoutId pill + whole-bar tactile lift; multi-select gives each button independent press lift.",
    previewCode: `"use client"

import * as React from "react"
import {
  AlignCenterIcon,
  AlignLeftIcon,
  AlignRightIcon,
  BoldIcon,
  ItalicIcon,
  UnderlineIcon,
} from "lucide-react"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

export function ToggleGroupDemo() {
  const [alignment, setAlignment] = React.useState<string[]>(["left"])
  const [formats, setFormats] = React.useState<string[]>(["bold"])

  return (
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
          <ToggleGroupItem value="underline" aria-label="Toggle underline">
            <UnderlineIcon />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
    </div>
  )
}`,
    examples: [],
    props: [
      {
        name: "multiple",
        type: "boolean",
        defaultValue: "false",
        description: "When false, renders a shared layoutId gliding pill; when true, allows multiple active items.",
      },
      {
        name: "variant",
        type: `"default" | "outline"`,
        defaultValue: `"default"`,
        description: "Inherited by child ToggleGroupItem elements.",
      },
      {
        name: "size",
        type: `"default" | "sm" | "lg"`,
        defaultValue: `"default"`,
        description: "Inherited by child ToggleGroupItem elements.",
      },
      {
        name: "spacing",
        type: "number",
        defaultValue: "2",
        description: "Gap multiplier between items. Set to 0 for a joined segmented bar.",
      },
      {
        name: "orientation",
        type: `"horizontal" | "vertical"`,
        defaultValue: `"horizontal"`,
        description: "Layout direction of the group.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables shared pill and tactile interactions for the group.",
      },
    ],
  },
  ...PHASE2_COMPONENT_DOCS,
  ...PHASE3_COMPONENT_DOCS,
  ...PHASE4_COMPONENT_DOCS,
}

export function getComponentDoc(slug: string): ComponentDoc | undefined {
  return COMPONENT_DOCS[slug as ComponentSlug]
}
