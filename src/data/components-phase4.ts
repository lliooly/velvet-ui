import type { ComponentDoc } from "@/data/components"

const REGISTRY_BASE = "https://velvet.shishishi.cc/r"

export type Phase4Slug =
  | "alert"
  | "avatar"
  | "button-group"
  | "calendar"
  | "chart"
  | "empty"
  | "field"
  | "input-group"
  | "input-otp"
  | "item"
  | "kbd"
  | "label"
  | "native-select"
  | "table"
  | "toast"

export const PHASE4_COMPONENT_DOCS: Record<Phase4Slug, ComponentDoc> = {
  toast: {
    slug: "toast",
    title: "Toast",
    description:
      "Native Base UI toast stack with frosted glass surfaces, Q-elastic rise, swipe-to-dismiss, and spring icon pop.",
    spring: "gentle",
    dependencies: ["@base-ui/react", "lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/toast.json`,
    sourcePath: "src/components/ui/toast.tsx",
    usageImport: `import { Toaster, toast } from "@/components/ui/toast"`,
    usageCode: `// Mount <Toaster /> once in your root layout, then call:
toast.add({
  title: "Changes saved",
  description: "Your Velvet UI preferences are synced.",
  type: "success",
})`,
    previewTitle: "Base UI Stacking Toasts",
    previewDescription:
      "Trigger multiple toasts to see Q-elastic stacking, hover to expand the stack, or drag/swipe to dismiss.",
    previewCode: `<Button
  variant="outline"
  onClick={() =>
    toast.add({
      title: "Deployment complete",
      description: "All 54 Velvet UI components are live.",
      type: "success",
    })
  }
>
  Show Success Toast
</Button>`,
    examples: [],
    props: [
      {
        name: "type",
        type: `"success" | "info" | "warning" | "error" | "loading"`,
        description: "Renders a spring-animated semantic status icon.",
      },
      {
        name: "toastManager",
        type: "ToastManager",
        defaultValue: "toast",
        description: "Optional custom Base UI manager created via createToastManager().",
      },
    ],
  },

  alert: {
    slug: "alert",
    title: "Alert",
    description:
      "Layout-aware frosted glass callout that shrinks cleanly from center on dismiss while smoothly nudging sibling elements.",
    spring: "gentle",
    dependencies: ["class-variance-authority", "motion"],
    registryUrl: `${REGISTRY_BASE}/alert.json`,
    sourcePath: "src/components/ui/alert.tsx",
    usageImport: `import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"`,
    usageCode: `<AnimatePresence mode="popLayout">
  <Alert key="notice">
    <SparklesIcon />
    <AlertTitle>Velvet Motion Active</AlertTitle>
    <AlertDescription>
      Layout-aware entrance and centered dismiss.
    </AlertDescription>
  </Alert>
</AnimatePresence>`,
    previewTitle: "Layout-Aware Alert Stack",
    previewDescription:
      "Dismiss any alert to see it scale out from center while remaining items glide up; insert at top to nudge siblings down.",
    previewCode: `<Alert variant="destructive">
  <AlertCircleIcon />
  <AlertTitle>Session expired</AlertTitle>
  <AlertDescription>Please sign in again to continue.</AlertDescription>
</Alert>`,
    examples: [],
    props: [
      {
        name: "variant",
        type: `"default" | "destructive"`,
        defaultValue: `"default"`,
        description: "Visual tone of the alert.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables mount and exit spring transitions.",
      },
    ],
  },

  avatar: {
    slug: "avatar",
    title: "Avatar",
    description:
      "Base UI avatar with gentle hover lift, spring-pop status badge, and overlapping AvatarGroup.",
    spring: "gentle",
    dependencies: ["@base-ui/react", "motion"],
    registryUrl: `${REGISTRY_BASE}/avatar.json`,
    sourcePath: "src/components/ui/avatar.tsx",
    usageImport: `import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/components/ui/avatar"`,
    usageCode: `<Avatar>
  <AvatarFallback>VU</AvatarFallback>
  <AvatarBadge className="bg-emerald-500" />
</Avatar>`,
    previewTitle: "Avatars, Badges & Group Lift",
    previewDescription:
      "Hover over avatars in the overlapping stack to see each badge lift gently above its neighbors.",
    previewCode: `<AvatarGroup>
  <Avatar><AvatarFallback>AL</AvatarFallback></Avatar>
  <Avatar><AvatarFallback>MK</AvatarFallback></Avatar>
  <Avatar><AvatarFallback>SY</AvatarFallback></Avatar>
  <AvatarGroupCount>+4</AvatarGroupCount>
</AvatarGroup>`,
    examples: [],
    props: [
      {
        name: "size",
        type: `"sm" | "default" | "lg"`,
        defaultValue: `"default"`,
        description: "Diameter preset for Avatar and AvatarBadge.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Disables hover lift and badge pop animation.",
      },
    ],
  },

  calendar: {
    slug: "calendar",
    title: "Calendar",
    description:
      "Frosted glass react-day-picker calendar with DocsSidebar-style gliding candidate hover and spring-animated date selection.",
    spring: "gentle",
    dependencies: ["react-day-picker", "lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/calendar.json`,
    sourcePath: "src/components/ui/calendar.tsx",
    usageImport: `import { Calendar } from "@/components/ui/calendar"`,
    usageCode: `<Calendar mode="single" selected={date} onSelect={setDate} />`,
    previewTitle: "Gliding Candidate & Selection Calendar",
    previewDescription:
      "Hover across dates to see the candidate ring glide smoothly between cells, and click to slide the primary selection pill with zero remount flicker.",
    previewCode: `<Calendar mode="single" selected={date} onSelect={setDate} />`,
    examples: [],
    props: [
      {
        name: "mode",
        type: `"single" | "multiple" | "range"`,
        description: "Selection mode passed to react-day-picker.",
      },
      {
        name: "showOutsideDays",
        type: "boolean",
        defaultValue: "true",
        description: "Displays leading/trailing days from adjacent months.",
      },
    ],
  },

  "input-otp": {
    slug: "input-otp",
    title: "Input OTP",
    description:
      "One-time passcode slots with frosted glass styling, spring-lifted active cell, and elastic character entry pop.",
    spring: "gentle",
    dependencies: ["input-otp", "lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/input-otp.json`,
    sourcePath: "src/components/ui/input-otp.tsx",
    usageImport: `import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp"`,
    usageCode: `<InputOTP maxLength={6}>
  <InputOTPGroup>
    <InputOTPSlot index={0} />
    <InputOTPSlot index={1} />
    <InputOTPSlot index={2} />
  </InputOTPGroup>
  <InputOTPSeparator />
  <InputOTPGroup>
    <InputOTPSlot index={3} />
    <InputOTPSlot index={4} />
    <InputOTPSlot index={5} />
  </InputOTPGroup>
</InputOTP>`,
    previewTitle: "Elastic Passcode Slots",
    previewDescription:
      "Type digits to watch each character pop into place and the active slot smoothly lift.",
    previewCode: `<InputOTP maxLength={6} value={value} onChange={setValue}>...</InputOTP>`,
    examples: [],
    props: [
      {
        name: "maxLength",
        type: "number",
        description: "Total number of OTP digits.",
      },
      {
        name: "disableMotion",
        type: "boolean",
        defaultValue: "false",
        description: "Available on InputOTPSlot to disable lift and character pop.",
      },
    ],
  },

  table: {
    slug: "table",
    title: "Table",
    description:
      "Frosted rounded data table with clean semantic dividers and optional spring-animated dynamic rows.",
    spring: "gentle",
    dependencies: ["motion"],
    registryUrl: `${REGISTRY_BASE}/table.json`,
    sourcePath: "src/components/ui/table.tsx",
    usageImport: `import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"`,
    usageCode: `<Table>
  <TableHeader>
    <TableRow>
      <TableHead>Preset</TableHead>
      <TableHead>Stiffness</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow animated>
      <TableCell>gentle</TableCell>
      <TableCell>150</TableCell>
    </TableRow>
  </TableBody>
</Table>`,
    previewTitle: "Frosted Data Table",
    previewDescription:
      "Click rows to toggle selection or add a row to observe optional spring row entrance.",
    previewCode: `<Table>...</Table>`,
    examples: [],
    props: [
      {
        name: "animated (TableRow)",
        type: "boolean",
        defaultValue: "false",
        description: "Enables gentle spring entrance on dynamically inserted rows.",
      },
    ],
  },

  chart: {
    slug: "chart",
    title: "Chart",
    description:
      "Composable Recharts primitives styled with semantic theme tokens, complete X/Y axes, legends, and frosted glass spring tooltips (Bar, Area, and Line).",
    spring: "micro",
    dependencies: ["recharts", "motion"],
    registryUrl: `${REGISTRY_BASE}/chart.json`,
    sourcePath: "src/components/ui/chart.tsx",
    usageImport: `import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"`,
    usageCode: `const chartConfig = {
  desktop: { label: "Desktop", color: "var(--chart-1)" },
  mobile: { label: "Mobile", color: "var(--chart-2)" },
} satisfies ChartConfig

<ChartContainer config={chartConfig} className="h-56 w-full">
  <BarChart data={data} accessibilityLayer>
    <CartesianGrid vertical={false} strokeDasharray="3 3" />
    <XAxis dataKey="month" tickLine={false} axisLine={false} />
    <YAxis tickLine={false} axisLine={false} width={32} />
    <ChartTooltip content={<ChartTooltipContent indicator="dashed" />} />
    <ChartLegend content={<ChartLegendContent />} />
    <Bar dataKey="desktop" fill="var(--color-desktop)" radius={[6, 6, 0, 0]} />
    <Bar dataKey="mobile" fill="var(--color-mobile)" radius={[6, 6, 0, 0]} />
  </BarChart>
</ChartContainer>`,
    previewTitle: "Bar Chart (Axes, Grid, Tooltip & Legend)",
    previewDescription:
      "Compose Recharts BarChart with ChartContainer, XAxis/YAxis, CartesianGrid, ChartLegendContent, and spring-animated frosted ChartTooltipContent.",
    previewCode: `<ChartContainer config={chartConfig} className="h-56 w-full">
  <BarChart data={chartData} accessibilityLayer>
    <CartesianGrid vertical={false} strokeDasharray="3 3" />
    <XAxis dataKey="month" tickLine={false} tickMargin={8} axisLine={false} />
    <YAxis tickLine={false} axisLine={false} tickMargin={8} width={32} />
    <ChartTooltip content={<ChartTooltipContent indicator="dashed" />} />
    <ChartLegend content={<ChartLegendContent />} />
    <Bar dataKey="desktop" fill="var(--color-desktop)" radius={[6, 6, 0, 0]} />
    <Bar dataKey="mobile" fill="var(--color-mobile)" radius={[6, 6, 0, 0]} />
  </BarChart>
</ChartContainer>`,
    examples: [
      {
        id: "chart-area",
        title: "Area Chart with Gradients",
        description:
          "Use Recharts AreaChart with SVG linearGradient defs referencing var(--color-<key>) tokens injected by ChartContainer.",
        code: `<ChartContainer config={chartConfig} className="h-56 w-full">
  <AreaChart data={chartData} accessibilityLayer>
    <CartesianGrid vertical={false} strokeDasharray="3 3" />
    <XAxis dataKey="month" tickLine={false} axisLine={false} />
    <YAxis tickLine={false} axisLine={false} width={32} />
    <ChartTooltip content={<ChartTooltipContent indicator="dot" />} />
    <ChartLegend content={<ChartLegendContent />} />
    <Area
      type="monotone"
      dataKey="mobile"
      stroke="var(--color-mobile)"
      fill="url(#mobileGrad)"
    />
    <Area
      type="monotone"
      dataKey="desktop"
      stroke="var(--color-desktop)"
      fill="url(#desktopGrad)"
    />
  </AreaChart>
</ChartContainer>`,
      },
      {
        id: "chart-line",
        title: "Line Chart with Line Tooltip Indicator",
        description:
          "Multi-series Recharts LineChart using indicator='line' on ChartTooltipContent and clean axis labels.",
        code: `<ChartContainer config={chartConfig} className="h-56 w-full">
  <LineChart data={chartData} accessibilityLayer>
    <CartesianGrid vertical={false} strokeDasharray="3 3" />
    <XAxis dataKey="month" tickLine={false} axisLine={false} />
    <YAxis tickLine={false} axisLine={false} width={32} />
    <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
    <ChartLegend content={<ChartLegendContent />} />
    <Line
      type="monotone"
      dataKey="desktop"
      stroke="var(--color-desktop)"
      strokeWidth={2}
      dot={false}
    />
    <Line
      type="monotone"
      dataKey="mobile"
      stroke="var(--color-mobile)"
      strokeWidth={2}
      dot={false}
    />
  </LineChart>
</ChartContainer>`,
      },
    ],
    props: [
      {
        name: "config (ChartContainer)",
        type: "ChartConfig",
        description: "Maps each dataKey to a label, optional icon, and light/dark CSS color injected as --color-<key>.",
      },
      {
        name: "indicator (ChartTooltipContent)",
        type: `"dot" | "line" | "dashed"`,
        defaultValue: `"dot"`,
        description: "Visual swatch style next to each series entry inside the frosted tooltip.",
      },
      {
        name: "hideLabel / hideIndicator",
        type: "boolean",
        defaultValue: "false",
        description: "Optionally hides the header label or series color swatch inside ChartTooltipContent.",
      },
      {
        name: "verticalAlign (ChartLegendContent)",
        type: `"top" | "bottom"`,
        defaultValue: `"bottom"`,
        description: "Controls spacing when placing ChartLegend above or below the chart.",
      },
    ],
  },

  field: {
    slug: "field",
    title: "Field",
    description:
      "Accessible form field layout primitives with smooth spring-expanding FieldError messages.",
    spring: "gentle",
    dependencies: ["class-variance-authority", "motion"],
    registryUrl: `${REGISTRY_BASE}/field.json`,
    sourcePath: "src/components/ui/field.tsx",
    usageImport: `import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"`,
    usageCode: `<Field>
  <FieldLabel htmlFor="name">Display name</FieldLabel>
  <Input id="name" placeholder="Velvet UI" />
  <FieldDescription>Visible across your workspace.</FieldDescription>
  <FieldError errors={errors} />
</Field>`,
    previewTitle: "Form Field with Animated Error",
    previewDescription:
      "Toggle validation state to see FieldError expand smoothly without snapping surrounding controls.",
    previewCode: `<FieldGroup>
  <Field data-invalid={hasError || undefined}>
    <FieldLabel htmlFor="handle">Handle</FieldLabel>
    <Input id="handle" aria-invalid={hasError || undefined} />
    <FieldError>
      {hasError ? "Handle must be at least 3 characters." : null}
    </FieldError>
  </Field>
</FieldGroup>`,
    examples: [],
    props: [
      {
        name: "orientation",
        type: `"vertical" | "horizontal" | "responsive"`,
        defaultValue: `"vertical"`,
        description: "Arranges label and control vertically or horizontally.",
      },
      {
        name: "errors (FieldError)",
        type: "Array<{ message?: string } | undefined>",
        description: "Deduplicates and animates validation error messages.",
      },
    ],
  },

  "input-group": {
    slug: "input-group",
    title: "Input Group",
    description:
      "Unified frosted glass input shell combining inline/block addons, keyboard hints, and action buttons with subtle click pop.",
    spring: "gentle",
    dependencies: ["class-variance-authority", "motion"],
    registryUrl: `${REGISTRY_BASE}/input-group.json`,
    sourcePath: "src/components/ui/input-group.tsx",
    usageImport: `import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group"`,
    usageCode: `<InputGroup>
  <InputGroupAddon>
    <SearchIcon />
  </InputGroupAddon>
  <InputGroupInput placeholder="Search..." />
  <InputGroupAddon align="inline-end">
    <Kbd>⌘K</Kbd>
  </InputGroupAddon>
</InputGroup>`,
    previewTitle: "Frosted Input Groups",
    previewDescription:
      "Zero seam artifacts thanks to unified container clipping and subtle elastic click feedback.",
    previewCode: `<InputGroup>
  <InputGroupAddon><InputGroupText>https://</InputGroupText></InputGroupAddon>
  <InputGroupInput placeholder="velvet-ui.dev" />
</InputGroup>`,
    examples: [],
    props: [
      {
        name: "align (InputGroupAddon)",
        type: `"inline-start" | "inline-end" | "block-start" | "block-end"`,
        defaultValue: `"inline-start"`,
        description: "Placement of the addon slot around the input.",
      },
    ],
  },

  empty: {
    slug: "empty",
    title: "Empty",
    description:
      "Frosted empty-state surface with gentle spring entrance and floating icon well.",
    spring: "gentle",
    dependencies: ["class-variance-authority", "motion"],
    registryUrl: `${REGISTRY_BASE}/empty.json`,
    sourcePath: "src/components/ui/empty.tsx",
    usageImport: `import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"`,
    usageCode: `<Empty>
  <EmptyHeader>
    <EmptyMedia variant="icon"><InboxIcon /></EmptyMedia>
    <EmptyTitle>No notifications</EmptyTitle>
    <EmptyDescription>You're all caught up.</EmptyDescription>
  </EmptyHeader>
</Empty>`,
    previewTitle: "Empty State Composition",
    previewDescription:
      "Click Replay to inspect the gentle entrance and icon pop.",
    previewCode: `<Empty>...</Empty>`,
    examples: [],
    props: [
      {
        name: "variant (EmptyMedia)",
        type: `"default" | "icon"`,
        defaultValue: `"default"`,
        description: "Renders a frosted icon well when set to icon.",
      },
    ],
  },

  item: {
    slug: "item",
    title: "Item",
    description:
      "Composable list row primitive with frosted variants and optional interactive press lift and pointer sheen.",
    spring: "gentle",
    dependencies: ["@base-ui/react", "class-variance-authority", "motion"],
    registryUrl: `${REGISTRY_BASE}/item.json`,
    sourcePath: "src/components/ui/item.tsx",
    usageImport: `import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"`,
    usageCode: `<ItemGroup>
  <Item variant="outline" interactive>
    <ItemMedia variant="icon"><SparklesIcon /></ItemMedia>
    <ItemContent>
      <ItemTitle>Velvet Spring Core</ItemTitle>
      <ItemDescription>Shared gentle Q-elastic physics</ItemDescription>
    </ItemContent>
  </Item>
</ItemGroup>`,
    previewTitle: "Interactive List Items",
    previewDescription:
      "Press and hover any interactive item to feel the restrained press lift and pointer sheen.",
    previewCode: `<ItemGroup>...</ItemGroup>`,
    examples: [],
    props: [
      {
        name: "variant",
        type: `"default" | "outline" | "muted"`,
        defaultValue: `"default"`,
        description: "Surface style of the item.",
      },
      {
        name: "interactive",
        type: "boolean",
        defaultValue: "false",
        description: "Enables tactile press lift, bounded drag, and pointer sheen.",
      },
    ],
  },

  kbd: {
    slug: "kbd",
    title: "Kbd",
    description:
      "Frosted tactile keycap with physical spring depression when pressed.",
    spring: "micro",
    dependencies: ["motion"],
    registryUrl: `${REGISTRY_BASE}/kbd.json`,
    sourcePath: "src/components/ui/kbd.tsx",
    usageImport: `import { Kbd, KbdGroup } from "@/components/ui/kbd"`,
    usageCode: `<KbdGroup>
  <Kbd>⌘</Kbd>
  <Kbd>K</Kbd>
</KbdGroup>`,
    previewTitle: "Interactive Tactile Keycaps",
    previewDescription:
      "Click or hold the demo keys below (or press your real ⌘ / Shift / K keys) to watch the keycaps depress with a micro spring.",
    previewCode: `<KbdGroup>
  <Kbd pressed={cmdDown}>⌘</Kbd>
  <Kbd pressed={kDown}>K</Kbd>
</KbdGroup>`,
    examples: [],
    props: [
      {
        name: "pressed",
        type: "boolean",
        defaultValue: "false",
        description: "Physically depresses the keycap with a crisp spring tap.",
      },
    ],
  },

  label: {
    slug: "label",
    title: "Label",
    description:
      "Accessible form label styled to pair cleanly with Velvet Base UI form controls.",
    spring: "micro",
    dependencies: [],
    registryUrl: `${REGISTRY_BASE}/label.json`,
    sourcePath: "src/components/ui/label.tsx",
    usageImport: `import { Label } from "@/components/ui/label"`,
    usageCode: `<div className="flex items-center gap-2">
  <Checkbox id="terms" />
  <Label htmlFor="terms">Accept terms and conditions</Label>
</div>`,
    previewTitle: "Form Control Labels",
    previewDescription:
      "Pairs directly with Checkbox, Switch, and Input with automatic peer-disabled styling.",
    previewCode: `<div className="flex items-center gap-2.5">
  <Checkbox id="label-terms" defaultChecked />
  <Label htmlFor="label-terms">
    Receive production deployment notifications
  </Label>
</div>`,
    examples: [],
    props: [
      {
        name: "htmlFor",
        type: "string",
        description: "Associates the label with a form control ID.",
      },
    ],
  },

  "button-group": {
    slug: "button-group",
    title: "Button Group",
    description:
      "Unified tactile toolbar where the entire pill lifts, drags, and gleams as one piece without splitting child buttons.",
    spring: "gentle",
    dependencies: ["@base-ui/react", "class-variance-authority"],
    registryUrl: `${REGISTRY_BASE}/button-group.json`,
    sourcePath: "src/components/ui/button-group.tsx",
    usageImport: `import {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
} from "@/components/ui/button-group"`,
    usageCode: `<ButtonGroup>
  <Button variant="outline">Back</Button>
  <Button variant="outline">Forward</Button>
</ButtonGroup>`,
    previewTitle: "Connected Action Toolbars",
    previewDescription:
      "Group related actions in horizontal or vertical clusters with clean shared borders.",
    previewCode: `<ButtonGroup>
  <Button variant="outline" size="sm">Archive</Button>
  <Button variant="outline" size="sm">Snooze</Button>
  <Button variant="outline" size="sm">Delete</Button>
</ButtonGroup>`,
    examples: [],
    props: [
      {
        name: "orientation",
        type: `"horizontal" | "vertical"`,
        defaultValue: `"horizontal"`,
        description: "Axis along which grouped controls connect.",
      },
    ],
  },

  "native-select": {
    slug: "native-select",
    title: "Native Select",
    description:
      "Not recommended — native OS select wrapper kept for compatibility. Prefer Velvet Select or Combobox for consistent animations and theming.",
    spring: "gentle",
    dependencies: ["lucide-react", "motion"],
    registryUrl: `${REGISTRY_BASE}/native-select.json`,
    sourcePath: "src/components/ui/native-select.tsx",
    usageImport: `import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from "@/components/ui/native-select"`,
    usageCode: `<NativeSelect defaultValue="gentle">
  <NativeSelectOption value="us-east">US East (Virginia)</NativeSelectOption>
  <NativeSelectOption value="eu-west">EU West (Frankfurt)</NativeSelectOption>
</NativeSelect>`,
    previewTitle: "Frosted Native Select",
    previewDescription:
      "Matches Velvet Input's click pop and invalid shake while preserving zero-overhead OS picker menus.",
    previewCode: `<NativeSelect defaultValue="gentle">
  <NativeSelectOption value="gentle">Gentle</NativeSelectOption>
  <NativeSelectOption value="velvet">Velvet</NativeSelectOption>
  <NativeSelectOption value="snappy">Snappy</NativeSelectOption>
</NativeSelect>`,
    examples: [],
    props: [
      {
        name: "size",
        type: `"default" | "sm"`,
        defaultValue: `"default"`,
        description: "Height preset of the select control.",
      },
      {
        name: "aria-invalid",
        type: `boolean | "true" | "false"`,
        description: "Triggers horizontal error shake when transitioning to true.",
      },
    ],
  },
}
