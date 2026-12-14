import type { ComponentSlug } from "@/data/docs-nav"
import { AI_COMPONENT_DOCS } from "@/data/components-ai"
import { PHASE2_COMPONENT_DOCS } from "@/data/components-phase2"
import { PHASE3_COMPONENT_DOCS } from "@/data/components-phase3"
import { PHASE4_COMPONENT_DOCS } from "@/data/components-phase4"
import type { DemoId } from "@/components/demos"
import type { PropDoc } from "@/components/docs/props-table"
import type { VelvetSpringName } from "@/lib/motion"

export interface ComponentExampleDoc {
  id: DemoId
  title: string
  description: string
}

export interface ComponentDoc {
  slug: ComponentSlug
  title: string
  badge?: string
  hasDemo?: boolean
  description: string
  spring: VelvetSpringName
  dependencies: string[]
  registryUrl: string
  sourcePath: string
  usageImport: string
  usageCode: string
  previewTitle: string
  previewDescription: string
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
    examples: [
      {
        id: "badge-tags",
        title: "Layout-Aware Tag List",
        description:
          "Wrap dynamic badges in AnimatePresence mode='popLayout' so newly inserted or removed tags smoothly nudge neighbors.",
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
    examples: [
      {
        id: "button-sizes",
        title: "Sizes & Icon Buttons",
        description:
          "Compact sizes automatically tune lift scale and sheen radius for crisp tactile balance.",
      },
      {
        id: "button-loading",
        title: "Loading & Disabled States",
        description:
          "Pair Button with Spinner for smooth async feedback; motion disables automatically when disabled.",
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
    examples: [
      {
        id: "checkbox-states",
        title: "Disabled & Invalid States",
        description: "Supports disabled and aria-invalid accessibility states out of the box.",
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
    examples: [
      {
        id: "input-disabled",
        title: "Disabled State",
        description: "Disabled inputs automatically disable click pulse and error shake.",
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
    examples: [
      {
        id: "radio-inline",
        title: "Compact Radio Items",
        description: "Use RadioGroupItem directly inside plain labels for minimal forms.",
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
    examples: [
      {
        id: "skeleton-card",
        title: "Media Card Placeholder",
        description: "Compose rounded blocks to match card layouts while loading.",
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
    examples: [
      {
        id: "spinner-button",
        title: "Inside Button & Badge",
        description: "Spinner composes naturally inside buttons and status badges.",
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
  ...AI_COMPONENT_DOCS,
}

export function getComponentDoc(slug: string): ComponentDoc | undefined {
  return COMPONENT_DOCS[slug as ComponentSlug]
}
