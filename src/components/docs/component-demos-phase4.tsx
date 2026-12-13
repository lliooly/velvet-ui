"use client"

import * as React from "react"
import {
  AlertCircleIcon,
  ArrowRightIcon,
  BellIcon,
  InboxIcon,
  InfoIcon,
  LayersIcon,
  PlusIcon,
  SearchIcon,
  SparklesIcon,
  XIcon,
  ZapIcon,
} from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from "recharts"

import { useVelvetSpring } from "@/lib/motion"
import type { ComponentSlug } from "@/data/docs-nav"
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
} from "@/components/ui/button-group"
import { Calendar } from "@/components/ui/calendar"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { Label } from "@/components/ui/label"
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { createToastManager, Toaster } from "@/components/ui/toast"

function ToastPrimaryDemo() {
  const manager = React.useMemo(() => createToastManager(), [])

  return (
    <Toaster toastManager={manager}>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            manager.add({
              title: "Invoice #1042 sent",
              description: "Delivered to finance@acme.com via Stripe.",
              type: "success",
            })
          }
        >
          Success
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            manager.add({
              title: "Preview ready",
              description: "Branch feat/billing deployed to staging.",
              type: "info",
            })
          }
        >
          Info
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            manager.add({
              title: "API quota at 85%",
              description: "Consider upgrading your workspace tier.",
              type: "warning",
            })
          }
        >
          Warning
        </Button>
        <Button
          size="sm"
          variant="destructive"
          onClick={() =>
            manager.add({
              title: "Deployment failed",
              description: "Typecheck error in src/server/billing.ts.",
              type: "error",
            })
          }
        >
          Error
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() =>
            manager.add({
              title: "Building release...",
              description: "Compiling production bundle for us-east-1.",
              type: "loading",
            })
          }
        >
          Loading
        </Button>
      </div>
    </Toaster>
  )
}

const INITIAL_ALERTS = [
  {
    id: "deploy",
    variant: "default" as const,
    title: "Production deployment succeeded",
    description:
      "Release v2.14.0 is live across all edge regions with zero downtime.",
  },
  {
    id: "rate-limit",
    variant: "destructive" as const,
    title: "API quota at 90%",
    description:
      "Upgrade your billing plan or enable auto-scaling to avoid request throttling.",
  },
]

function AlertPrimaryDemo() {
  const [alerts, setAlerts] = React.useState(INITIAL_ALERTS)
  const [counter, setCounter] = React.useState(1)
  const gentle = useVelvetSpring("gentle")

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-3">
      <div className="flex w-full flex-col gap-3">
        <AnimatePresence mode="popLayout">
          {alerts.map((item) => (
            <Alert key={item.id} variant={item.variant}>
              {item.variant === "destructive" ? (
                <AlertCircleIcon />
              ) : (
                <SparklesIcon />
              )}
              <AlertTitle>{item.title}</AlertTitle>
              <AlertDescription>{item.description}</AlertDescription>
              <AlertAction>
                <Button
                  size="icon-xs"
                  variant="ghost"
                  aria-label={`Dismiss ${item.title}`}
                  onClick={() =>
                    setAlerts((prev) => prev.filter((a) => a.id !== item.id))
                  }
                >
                  <XIcon />
                </Button>
              </AlertAction>
            </Alert>
          ))}
        </AnimatePresence>
      </div>

      <motion.div
        layout
        transition={gentle}
        className="flex flex-wrap items-center justify-center gap-2 pt-1"
      >
        <Button
          size="xs"
          variant="outline"
          onClick={() => {
            setAlerts((prev) => [
              {
                id: `inserted-${counter}`,
                variant: "default",
                title: `Notice #${counter}`,
                description:
                  "Inserted at top — nudges sibling alerts down cleanly.",
              },
              ...prev,
            ])
            setCounter((c) => c + 1)
          }}
        >
          <PlusIcon data-icon="inline-start" />
          Insert at Top
        </Button>
        <Button
          size="xs"
          variant="outline"
          onClick={() => setAlerts(INITIAL_ALERTS)}
        >
          Reset Stack
        </Button>
      </motion.div>
    </div>
  )
}

function AvatarPrimaryDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-8">
      <div className="flex items-center gap-3">
        <Avatar size="sm">
          <AvatarFallback>SM</AvatarFallback>
          <AvatarBadge className="bg-emerald-500" />
        </Avatar>
        <Avatar>
          <AvatarFallback>VU</AvatarFallback>
          <AvatarBadge className="bg-emerald-500" />
        </Avatar>
        <Avatar size="lg">
          <AvatarFallback>LG</AvatarFallback>
          <AvatarBadge className="bg-sky-500" />
        </Avatar>
      </div>

      <AvatarGroup>
        <Avatar>
          <AvatarFallback>AL</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>MK</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>SY</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>JD</AvatarFallback>
        </Avatar>
        <AvatarGroupCount>+5</AvatarGroupCount>
      </AvatarGroup>
    </div>
  )
}

function CalendarPrimaryDemo() {
  const [date, setDate] = React.useState<Date | undefined>(() => new Date())

  return (
    <Calendar
      mode="single"
      selected={date}
      onSelect={setDate}
    />
  )
}

function InputOTPPrimaryDemo() {
  const [value, setValue] = React.useState("482")

  return (
    <div className="flex flex-col items-center gap-3">
      <InputOTP maxLength={6} value={value} onChange={setValue}>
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
      </InputOTP>
      <p className="font-mono text-xs text-muted-foreground">
        Value: {value || "empty"}
      </p>
    </div>
  )
}

const INITIAL_ROWS = [
  { id: "INV-2041", customer: "Linear Labs", plan: "Enterprise", amount: "$2,400.00", status: "Paid" },
  { id: "INV-2042", customer: "Raycast Inc.", plan: "Pro Team", amount: "$490.00", status: "Paid" },
  { id: "INV-2043", customer: "Vercel Corp", plan: "Enterprise", amount: "$3,200.00", status: "Pending" },
  { id: "INV-2044", customer: "Supabase", plan: "Pro Team", amount: "$680.00", status: "Paid" },
]

function TablePrimaryDemo() {
  const [selected, setSelected] = React.useState<string>("INV-2041")
  const [rows, setRows] = React.useState(INITIAL_ROWS)

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Invoice</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Plan</TableHead>
            <TableHead className="text-right">Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow
              key={row.id}
              animated
              data-state={selected === row.id ? "selected" : undefined}
              onClick={() => setSelected(row.id)}
              className="cursor-pointer"
            >
              <TableCell className="font-mono font-medium">{row.id}</TableCell>
              <TableCell>{row.customer}</TableCell>
              <TableCell>
                <Badge variant="outline" disableMotion className="text-[10.5px]">
                  {row.plan}
                </Badge>
              </TableCell>
              <TableCell className="text-right font-mono tabular-nums">
                {row.amount}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <div className="flex justify-end">
        <Button
          size="xs"
          variant="outline"
          onClick={() =>
            setRows((prev) =>
              prev.length > 4
                ? INITIAL_ROWS
                : [
                    ...prev,
                    {
                      id: "INV-2045",
                      customer: "Stripe Studio",
                      plan: "Enterprise",
                      amount: "$1,850.00",
                      status: "Paid",
                    },
                  ]
            )
          }
        >
          <PlusIcon data-icon="inline-start" />
          {rows.length > 4 ? "Reset Invoices" : "Add Invoice"}
        </Button>
      </div>
    </div>
  )
}

const CHART_DATA = [
  { month: "Jan", desktop: 186, mobile: 80 },
  { month: "Feb", desktop: 305, mobile: 200 },
  { month: "Mar", desktop: 237, mobile: 120 },
  { month: "Apr", desktop: 273, mobile: 190 },
  { month: "May", desktop: 349, mobile: 240 },
  { month: "Jun", desktop: 414, mobile: 290 },
]

const CHART_CONFIG = {
  desktop: {
    label: "Desktop",
    color: "var(--chart-1)",
  },
  mobile: {
    label: "Mobile",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig

function ChartPrimaryDemo() {
  return (
    <Card size="sm" className="w-full max-w-lg">
      <CardHeader className="border-b border-border/60">
        <CardTitle className="text-sm">Bar Chart — Desktop vs Mobile</CardTitle>
        <CardDescription className="text-xs">
          January – June 2026 · Complete X/Y axes, gridlines, frosted tooltip &amp; legend.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={CHART_CONFIG} className="h-56 w-full">
          <BarChart data={CHART_DATA} accessibilityLayer>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="month"
              tickLine={false}
              tickMargin={8}
              axisLine={false}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              width={32}
            />
            <ChartTooltip
              cursor={{ fill: "var(--muted)", opacity: 0.35 }}
              content={<ChartTooltipContent indicator="dashed" />}
            />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar dataKey="desktop" fill="var(--color-desktop)" radius={[6, 6, 0, 0]} />
            <Bar dataKey="mobile" fill="var(--color-mobile)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

function ChartAreaDemo() {
  return (
    <Card size="sm" className="w-full max-w-lg">
      <CardHeader className="border-b border-border/60">
        <CardTitle className="text-sm">Area Chart — Gradient Series</CardTitle>
        <CardDescription className="text-xs">
          Smooth monotone area curves with SVG gradient fills and semantic chart tokens.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={CHART_CONFIG} className="h-56 w-full">
          <AreaChart data={CHART_DATA} accessibilityLayer>
            <defs>
              <linearGradient id="velvetDesktopGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-desktop)" stopOpacity={0.35} />
                <stop offset="95%" stopColor="var(--color-desktop)" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="velvetMobileGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-mobile)" stopOpacity={0.35} />
                <stop offset="95%" stopColor="var(--color-mobile)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="month"
              tickLine={false}
              tickMargin={8}
              axisLine={false}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              width={32}
            />
            <ChartTooltip content={<ChartTooltipContent indicator="dot" />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Area
              type="monotone"
              dataKey="mobile"
              stroke="var(--color-mobile)"
              strokeWidth={2}
              fill="url(#velvetMobileGrad)"
            />
            <Area
              type="monotone"
              dataKey="desktop"
              stroke="var(--color-desktop)"
              strokeWidth={2}
              fill="url(#velvetDesktopGrad)"
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

function ChartLineDemo() {
  return (
    <Card size="sm" className="w-full max-w-lg">
      <CardHeader className="border-b border-border/60">
        <CardTitle className="text-sm">Line Chart — Trend Comparison</CardTitle>
        <CardDescription className="text-xs">
          Clean multi-line comparison with interactive hover dots and line-indicator tooltips.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={CHART_CONFIG} className="h-56 w-full">
          <LineChart data={CHART_DATA} accessibilityLayer>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="month"
              tickLine={false}
              tickMargin={8}
              axisLine={false}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              width={32}
            />
            <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Line
              type="monotone"
              dataKey="desktop"
              stroke="var(--color-desktop)"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 5 }}
            />
            <Line
              type="monotone"
              dataKey="mobile"
              stroke="var(--color-mobile)"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

function FieldPrimaryDemo() {
  const [invalid, setInvalid] = React.useState(false)

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <FieldGroup>
        <Field data-invalid={invalid || undefined}>
          <FieldLabel htmlFor="velvet-field-handle">Registry namespace</FieldLabel>
          <Input
            id="velvet-field-handle"
            defaultValue="@velvet"
            aria-invalid={invalid || undefined}
          />
          <FieldDescription>
            Used when installing components via shadcn CLI.
          </FieldDescription>
          <FieldError>
            {invalid ? "Namespace must contain only lowercase letters." : null}
          </FieldError>
        </Field>
      </FieldGroup>
      <div className="flex justify-end">
        <Button
          size="xs"
          variant={invalid ? "secondary" : "outline"}
          onClick={() => setInvalid((v) => !v)}
        >
          {invalid ? "Clear FieldError" : "Trigger FieldError"}
        </Button>
      </div>
    </div>
  )
}

function InputGroupPrimaryDemo() {
  const [url, setUrl] = React.useState("velvet-ui.dev")

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <InputGroup>
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput placeholder="Search 54 components..." />
        <InputGroupAddon align="inline-end">
          <Kbd>⌘K</Kbd>
        </InputGroupAddon>
      </InputGroup>

      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput value={url} onChange={(e) => setUrl(e.target.value)} />
        <InputGroupAddon align="inline-end">
          <InputGroupButton variant="secondary" size="xs">
            Go
            <ArrowRightIcon />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}

function EmptyPrimaryDemo() {
  return (
    <div className="w-full max-w-md">
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <InboxIcon />
          </EmptyMedia>
          <EmptyTitle>No failed deployments</EmptyTitle>
          <EmptyDescription>
            All production services are running normally across your clusters.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button size="sm" variant="outline">
            <SparklesIcon data-icon="inline-start" />
            New Deployment
          </Button>
        </EmptyContent>
      </Empty>
    </div>
  )
}

function ItemPrimaryDemo() {
  return (
    <ItemGroup className="w-full max-w-md">
      <Item variant="outline" interactive>
        <ItemMedia variant="icon">
          <SparklesIcon className="text-foreground" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>GitHub Repository Sync</ItemTitle>
          <ItemDescription>
            Automatically build and deploy preview environments on every pull request.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Badge variant="secondary" disableMotion>Connected</Badge>
        </ItemActions>
      </Item>

      <Item variant="outline" interactive>
        <ItemMedia variant="icon">
          <ZapIcon className="text-foreground" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Stripe Billing Webhooks</ItemTitle>
          <ItemDescription>
            Sync subscription invoices, seat counts, and payment alerts in real time.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Badge variant="outline" disableMotion>Active</Badge>
        </ItemActions>
      </Item>
    </ItemGroup>
  )
}

function KbdPrimaryDemo() {
  const [pressedKey, setPressedKey] = React.useState<string | null>(null)

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => setPressedKey(e.key.toLowerCase())
    const up = () => setPressedKey(null)
    window.addEventListener("keydown", down)
    window.addEventListener("keyup", up)
    return () => {
      window.removeEventListener("keydown", down)
      window.removeEventListener("keyup", up)
    }
  }, [])

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-4">
        <KbdGroup>
          <Kbd
            pressed={pressedKey === "meta"}
            onPointerDown={() => setPressedKey("meta")}
            onPointerUp={() => setPressedKey(null)}
            className="cursor-pointer"
          >
            ⌘
          </Kbd>
          <Kbd
            pressed={pressedKey === "k"}
            onPointerDown={() => setPressedKey("k")}
            onPointerUp={() => setPressedKey(null)}
            className="cursor-pointer"
          >
            K
          </Kbd>
        </KbdGroup>

        <KbdGroup>
          <Kbd
            pressed={pressedKey === "shift"}
            onPointerDown={() => setPressedKey("shift")}
            onPointerUp={() => setPressedKey(null)}
            className="cursor-pointer"
          >
            ⇧
          </Kbd>
          <Kbd
            pressed={pressedKey === "p"}
            onPointerDown={() => setPressedKey("p")}
            onPointerUp={() => setPressedKey(null)}
            className="cursor-pointer"
          >
            P
          </Kbd>
        </KbdGroup>
      </div>
      <span className="text-xs text-muted-foreground">
        Click any keycap or press ⌘ / Shift / K / P on your keyboard
      </span>
    </div>
  )
}

function LabelPrimaryDemo() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2.5">
        <Checkbox id="velvet-label-demo" defaultChecked />
        <Label htmlFor="velvet-label-demo">
          Receive production deployment notifications
        </Label>
      </div>
      <div className="flex items-center gap-2.5">
        <Checkbox id="velvet-label-disabled" disabled />
        <Label htmlFor="velvet-label-disabled">
          Disabled peer automatically dims label
        </Label>
      </div>
    </div>
  )
}

function ButtonGroupPrimaryDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <ButtonGroup>
        <Button variant="outline" size="sm">
          <LayersIcon data-icon="inline-start" />
          Layers
        </Button>
        <Button variant="outline" size="sm">
          <BellIcon data-icon="inline-start" />
          Alerts
        </Button>
        <Button variant="outline" size="sm">
          Deploy
        </Button>
      </ButtonGroup>

      <ButtonGroup>
        <ButtonGroupText>Environment</ButtonGroupText>
        <ButtonGroupSeparator />
        <Button variant="outline" size="sm">
          Staging
        </Button>
        <Button variant="outline" size="sm">
          Prod
        </Button>
      </ButtonGroup>
    </div>
  )
}

function NativeSelectPrimaryDemo() {
  const [invalid, setInvalid] = React.useState(false)

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      <div className="flex items-start gap-2.5 rounded-2xl border border-border/80 bg-muted/40 px-3.5 py-2.5 text-xs text-muted-foreground">
        <InfoIcon className="mt-0.5 size-3.5 shrink-0 text-foreground" />
        <span>
          <strong className="font-medium text-foreground">Not recommended:</strong>{" "}
          Native OS dropdowns cannot render custom animations or consistent theming. Prefer Velvet{" "}
          <strong className="font-medium text-foreground">Select</strong> or{" "}
          <strong className="font-medium text-foreground">Combobox</strong> whenever possible.
        </span>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <NativeSelect
          defaultValue="us-east"
          aria-invalid={invalid || undefined}
          onChange={() => invalid && setInvalid(false)}
        >
          <NativeSelectOption value="us-east">US East (Virginia)</NativeSelectOption>
          <NativeSelectOption value="eu-west">EU West (Frankfurt)</NativeSelectOption>
          <NativeSelectOption value="ap-east">Asia Pacific (Tokyo)</NativeSelectOption>
        </NativeSelect>
        <Button
          size="sm"
          variant={invalid ? "secondary" : "outline"}
          onClick={() => setInvalid((v) => !v)}
        >
          {invalid ? "Clear Error" : "Trigger Shake"}
        </Button>
      </div>
    </div>
  )
}

export function ComponentExampleDemoPhase4({ exampleId }: { exampleId: string }) {
  switch (exampleId) {
    case "chart-area":
      return <ChartAreaDemo />
    case "chart-line":
      return <ChartLineDemo />
    default:
      return null
  }
}

export function ComponentPrimaryDemoPhase4({ slug }: { slug: ComponentSlug }) {
  switch (slug) {
    case "toast":
      return <ToastPrimaryDemo />
    case "alert":
      return <AlertPrimaryDemo />
    case "avatar":
      return <AvatarPrimaryDemo />
    case "calendar":
      return <CalendarPrimaryDemo />
    case "input-otp":
      return <InputOTPPrimaryDemo />
    case "table":
      return <TablePrimaryDemo />
    case "chart":
      return <ChartPrimaryDemo />
    case "field":
      return <FieldPrimaryDemo />
    case "input-group":
      return <InputGroupPrimaryDemo />
    case "empty":
      return <EmptyPrimaryDemo />
    case "item":
      return <ItemPrimaryDemo />
    case "kbd":
      return <KbdPrimaryDemo />
    case "label":
      return <LabelPrimaryDemo />
    case "button-group":
      return <ButtonGroupPrimaryDemo />
    case "native-select":
      return <NativeSelectPrimaryDemo />
    default:
      return null
  }
}
