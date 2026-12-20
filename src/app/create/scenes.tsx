"use client"

import * as React from "react"
import {
  ArrowUpRight,
  Bell,
  Check,
  CpuIcon,
  FileCode2Icon,
  FileJsonIcon,
  FolderGit2Icon,
  HardDrive,
  Mail,
  PlusIcon,
  RotateCcwIcon,
  SearchIcon,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  SparklesIcon,
  TerminalIcon,
  ThumbsUpIcon,
  TrendingUp,
  Users,
  Zap,
  ZapIcon,
} from "lucide-react"
import {
  IconAdjustmentsHorizontal,
  IconArrowUpRight,
  IconBell,
  IconBolt,
  IconCheck,
  IconMail,
  IconServer,
  IconShieldCheck,
  IconSparkles,
  IconTrendingUp,
  IconUsers,
} from "@tabler/icons-react"
import {
  ArrowUpRightIcon,
  BellIcon,
  CheckIcon,
  EnvelopeSimpleIcon,
  HardDrivesIcon,
  LightningIcon,
  ShieldCheckIcon,
  SlidersHorizontalIcon,
  SparkleIcon,
  TrendUpIcon,
  UsersIcon,
} from "@phosphor-icons/react"
import {
  RiArrowRightUpLine,
  RiCheckLine,
  RiEqualizerLine,
  RiFlashlightLine,
  RiGroupLine,
  RiHardDrive2Line,
  RiLineChartLine,
  RiMailLine,
  RiNotification3Line,
  RiShieldCheckLine,
  RiSparklingLine,
} from "@remixicon/react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  AnalyticsUpIcon,
  ArrowUpRight01Icon,
  FlashIcon,
  HardDriveIcon,
  Mail01Icon,
  Notification02Icon,
  SecurityCheckIcon,
  SlidersHorizontalIcon as HugeSlidersIcon,
  SparklesIcon as HugeSparklesIcon,
  Tick02Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons"
import { motion } from "motion/react"
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"

import { useVelvetMotion, useVelvetSpring } from "@/lib/motion"
import { cn } from "@/lib/utils"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Alert, AlertTitle } from "@/components/ui/alert"
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
} from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"
import { Calendar } from "@/components/ui/calendar"
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Checkbox } from "@/components/ui/checkbox"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from "@/components/ui/code-block"
import {
  Context,
  ContextBreakdown,
  ContextContent,
  ContextFooter,
  ContextHeader,
  ContextTrigger,
} from "@/components/ui/context"
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field"
import {
  FileTree,
  FileTreeFile,
  FileTreeFolder,
} from "@/components/ui/file-tree"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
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
import {
  Message,
  MessageAction,
  MessageActions,
  MessageContent,
  MessageCopyButton,
} from "@/components/ui/message"
import {
  ModelSelector,
  ModelSelectorContent,
  ModelSelectorGroup,
  ModelSelectorItem,
  ModelSelectorTrigger,
  type ReasoningEffort,
} from "@/components/ui/model-selector"
import {
  Plan,
  PlanContent,
  PlanHeader,
  PlanTitle,
} from "@/components/ui/plan"
import { Progress } from "@/components/ui/progress"
import {
  PromptInput,
  PromptInputAttachment,
  PromptInputAttachments,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
  type PromptInputStatus,
} from "@/components/ui/prompt-input"
import {
  PromptSuggestion,
  PromptSuggestions,
} from "@/components/ui/prompt-suggestions"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Reasoning,
  ReasoningContent,
  ReasoningTrigger,
} from "@/components/ui/reasoning"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Slider } from "@/components/ui/slider"
import {
  SourceItem,
  Sources,
  SourcesContent,
  SourcesTrigger,
} from "@/components/ui/sources"
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Task,
  TaskContent,
  TaskFile,
  TaskItem,
  TaskTrigger,
} from "@/components/ui/task"
import {
  Terminal,
  TerminalActions,
  TerminalContent,
  TerminalCopyButton,
  TerminalHeader,
  TerminalStatus,
  TerminalTitle,
} from "@/components/ui/terminal"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  ToolCall,
  ToolCallContent,
  ToolCallHeader,
  ToolChain,
  ToolChainContent,
  ToolChainStep,
  ToolChainTrigger,
} from "@/components/ui/tool-call"

export type GlyphName =
  | "bolt"
  | "arrowUpRight"
  | "check"
  | "sparkles"
  | "bell"
  | "shield"
  | "users"
  | "trend"
  | "mail"
  | "storage"
  | "sliders"

const GLYPH_INDEX: Record<GlyphName, number> = {
  bolt: 0,
  arrowUpRight: 1,
  check: 2,
  sparkles: 3,
  bell: 4,
  shield: 5,
  users: 6,
  trend: 7,
  mail: 8,
  storage: 9,
  sliders: 10,
}

const HUGE_GLYPHS = [
  FlashIcon,
  ArrowUpRight01Icon,
  Tick02Icon,
  HugeSparklesIcon,
  Notification02Icon,
  SecurityCheckIcon,
  UserGroupIcon,
  AnalyticsUpIcon,
  Mail01Icon,
  HardDriveIcon,
  HugeSlidersIcon,
] as const

type ComponentGlyph = React.ComponentType<{
  size?: number | string
  className?: string
}>

const LIBRARY_GLYPHS: Record<string, readonly ComponentGlyph[]> = {
  lucide: [
    Zap,
    ArrowUpRight,
    Check,
    Sparkles,
    Bell,
    ShieldCheck,
    Users,
    TrendingUp,
    Mail,
    HardDrive,
    SlidersHorizontal,
  ],
  tabler: [
    IconBolt,
    IconArrowUpRight,
    IconCheck,
    IconSparkles,
    IconBell,
    IconShieldCheck,
    IconUsers,
    IconTrendingUp,
    IconMail,
    IconServer,
    IconAdjustmentsHorizontal,
  ],
  phosphor: [
    LightningIcon,
    ArrowUpRightIcon,
    CheckIcon,
    SparkleIcon,
    BellIcon,
    ShieldCheckIcon,
    UsersIcon,
    TrendUpIcon,
    EnvelopeSimpleIcon,
    HardDrivesIcon,
    SlidersHorizontalIcon,
  ],
  remixicon: [
    RiFlashlightLine,
    RiArrowRightUpLine,
    RiCheckLine,
    RiSparklingLine,
    RiNotification3Line,
    RiShieldCheckLine,
    RiGroupLine,
    RiLineChartLine,
    RiMailLine,
    RiHardDrive2Line,
    RiEqualizerLine,
  ],
}

export function Glyph({
  library,
  name = "bolt",
  size = 16,
  className,
}: {
  library: string
  name?: GlyphName
  size?: number
  className?: string
}) {
  const idx = GLYPH_INDEX[name] ?? 0
  if (library === "hugeicons") {
    return (
      <HugeiconsIcon
        size={size}
        icon={HUGE_GLYPHS[idx]}
        className={cn("shrink-0", className)}
      />
    )
  }
  const set = LIBRARY_GLYPHS[library] ?? LIBRARY_GLYPHS.lucide
  const Icon = set[idx] ?? Zap
  return <Icon size={size} className={cn("shrink-0", className)} />
}

const emptySubscribe = () => () => {}

const WEEKLY_SERIES = [
  { label: "Mon", active: 340, returning: 210 },
  { label: "Tue", active: 420, returning: 265 },
  { label: "Wed", active: 395, returning: 248 },
  { label: "Thu", active: 510, returning: 320 },
  { label: "Fri", active: 585, returning: 372 },
  { label: "Sat", active: 640, returning: 418 },
  { label: "Sun", active: 728, returning: 486 },
]

const MONTHLY_SERIES = [
  { label: "W1", active: 2140, returning: 1380 },
  { label: "W2", active: 2590, returning: 1690 },
  { label: "W3", active: 2880, returning: 1940 },
  { label: "W4", active: 3646, returning: 2480 },
]

const ANALYTICS_CONFIG = {
  active: { label: "Active users", color: "var(--primary)" },
  returning: { label: "Returning", color: "var(--muted-foreground)" },
} satisfies ChartConfig

const TEAM_MEMBERS = [
  {
    initials: "AM",
    name: "Alex Morgan",
    handle: "alex@acme.dev",
    role: "Owner",
    online: true,
  },
  {
    initials: "LC",
    name: "Lea Chen",
    handle: "lea@acme.dev",
    role: "Editor",
    online: true,
  },
  {
    initials: "SR",
    name: "Sam Rivers",
    handle: "sam@acme.dev",
    role: "Viewer",
    online: false,
  },
  {
    initials: "DK",
    name: "Daniel Kim",
    handle: "daniel@acme.dev",
    role: "Editor",
    online: true,
  },
] as const

const TRAFFIC_SOURCES = [
  { name: "Direct & CLI", share: 52, delta: "+6.4%" },
  { name: "Documentation", share: 32, delta: "+4.1%" },
  { name: "Organic search", share: 16, delta: "+1.9%" },
] as const

const RECENT_INVOICES = [
  { id: "INV-2041", workspace: "Studio North", tier: "Scale", amount: "$480" },
  { id: "INV-2042", workspace: "Linear Labs", tier: "Pro", amount: "$140" },
  { id: "INV-2043", workspace: "Raycast Team", tier: "Scale", amount: "$480" },
  { id: "INV-2044", workspace: "Arc Systems", tier: "Pro", amount: "$140" },
  { id: "INV-2045", workspace: "Base Studio", tier: "Scale", amount: "$480" },
] as const

const ACTIVITY_ITEMS = [
  {
    initials: "AM",
    title: "Deployed v2.14.0",
    meta: "main · 42s",
    badge: "Ready",
  },
  {
    initials: "LC",
    title: "Rotated CI API key",
    meta: "security · 18m ago",
    badge: "Audit",
  },
  {
    initials: "DK",
    title: "Merged feat/billing",
    meta: "#418 · 1h ago",
    badge: "PR",
  },
  {
    initials: "SR",
    title: "Exported usage CSV",
    meta: "billing · 3h ago",
    badge: "CSV",
  },
] as const

const EDGE_REGIONS = [
  { id: "iad1", label: "US East", latency: "22ms", load: 72 },
  { id: "fra1", label: "EU Central", latency: "34ms", load: 54 },
  { id: "hnd1", label: "AP Northeast", latency: "41ms", load: 46 },
] as const

const NOTIFICATION_ITEMS = [
  { key: "releases", title: "Deployments" },
  { key: "activity", title: "Team mentions" },
  { key: "digest", title: "Weekly summary" },
] as const

const INVITE_ROLE_ITEMS = [
  { value: "editor", label: "Editor" },
  { value: "admin", label: "Admin" },
  { value: "viewer", label: "Viewer" },
] as const

const WORKSPACE_REGION_ITEMS = [
  { value: "iad1", label: "iad1 — Washington, D.C." },
  { value: "sfo1", label: "sfo1 — San Francisco" },
  { value: "fra1", label: "fra1 — Frankfurt" },
  { value: "hnd1", label: "hnd1 — Tokyo" },
] as const

const SETTINGS_NAV_GROUPS = [
  {
    group: "Workspace",
    items: [
      { id: "general", label: "General" },
      { id: "members", label: "Members" },
      { id: "domains", label: "Domains" },
      { id: "integrations", label: "Integrations" },
    ],
  },
  {
    group: "Security",
    items: [
      { id: "auth", label: "SSO & Auth" },
      { id: "keys", label: "API Keys" },
      { id: "webhooks", label: "Webhooks" },
      { id: "audit", label: "Audit Log" },
    ],
  },
  {
    group: "Billing",
    items: [
      { id: "plan", label: "Plan & Usage" },
      { id: "invoices", label: "Invoices" },
      { id: "notifications", label: "Notifications" },
    ],
  },
] as const

const STATIC_CALENDAR_DATE = new Date(2026, 11, 19)

/* -------------------------------------------------------------------------- */
/* Realistic AI Coding Assistant Thread Data                                  */
/* -------------------------------------------------------------------------- */

const MODEL_LABELS: Record<string, string> = {
  "claude-sonnet-4": "Claude Sonnet 4",
  "gemini-4-pro": "Gemini 4 Pro",
  "gpt-6.3-astra": "GPT-6.3 Astra",
  "o4-mini": "o4-mini",
}

const HYDRATION_PATCH_CODE = `// src/components/pricing/billing-cycle.tsx
const INITIAL_BILLING_MONTH = new Date(2026, 11, 1)

export function BillingCalendar() {
  const [date, setDate] = React.useState<Date | undefined>(INITIAL_BILLING_MONTH)

  return (
    <Calendar
      mode="single"
      defaultMonth={INITIAL_BILLING_MONTH}
      today={INITIAL_BILLING_MONTH}
      selected={date}
      onSelect={setDate}
    />
  )
}`

const SQL_INDEX_CODE = `-- migrations/20261219_orders_composite_idx.sql
CREATE INDEX CONCURRENTLY idx_orders_org_status_created
  ON orders (organization_id, status, created_at DESC)
  WHERE deleted_at IS NULL;`

const RATE_LIMIT_CODE = `// src/proxy.ts
export async function proxy(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "127.0.0.1"
  const { allowed, remaining } = await limiter.check(ip, { limit: 120, windowMs: 60_000 })

  if (!allowed) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 })
  }
  const res = NextResponse.next()
  res.headers.set("X-RateLimit-Remaining", String(remaining))
  return res
}`

const BUILD_LOG_OUTPUT = `▲ Next.js 16.5.1 (Turbopack)
✓ Compiled successfully in 1.2s
✓ Finished TypeScript in 1.8s
✓ Generating static pages (42/42) in 940ms`

interface ThreadPreset {
  id: string
  group: "Today" | "Previous 7 days"
  title: string
  userPrompt: string
  reasoning: string
  toolTitle: string
  filePath: string
  codeFile: string
  codeLang: string
  code: string
  summary: string
  secondUser: string
  secondReply: string
  followUps: readonly string[]
  terminalCmd: string
  terminalOut: string
  usedTokens: number
}

const AI_THREADS: readonly ThreadPreset[] = [
  {
    id: "hydration",
    group: "Today",
    title: "Fix prerender Date mismatch on /pricing",
    userPrompt:
      "Seeing a Next.js 16 prerender error on /pricing after enabling cacheComponents: unstable new Date() inside BillingCalendar. Trace and patch it.",
    reasoning:
      "react-day-picker defaults defaultMonth and today to new Date() when omitted. With cacheComponents enabled, calling new Date() during prerender throws. Passing deterministic initial props resolves both SSR and hydration.",
    toolTitle: "Read 2 files, edited billing-cycle.tsx",
    filePath: "src/components/pricing/billing-cycle.tsx",
    codeFile: "src/components/pricing/billing-cycle.tsx",
    codeLang: "tsx",
    code: HYDRATION_PATCH_CODE,
    summary:
      "Root cause: `<Calendar />` omitted `defaultMonth` and `today`, causing `react-day-picker` to evaluate `new Date()` during prerender. I pinned both props to a static anchor date and verified `pnpm build` passes across all 42 routes.",
    secondUser: "Does /checkout have any similar Date calls during SSR?",
    secondReply:
      "Scanned `src/app/checkout` and `src/components/checkout` — all date formatting runs inside `useEffect` or server actions, so no other prerender mismatches remain.",
    followUps: [
      "Add Playwright hydration test",
      "Inspect bundle diff",
      "Open pull request",
    ],
    terminalCmd: "pnpm build",
    terminalOut: BUILD_LOG_OUTPUT,
    usedTokens: 48_200,
  },
  {
    id: "postgres",
    group: "Today",
    title: "Composite index for orders dashboard",
    userPrompt:
      "The /api/orders query takes 840ms at p95 when filtering by organization_id and status sorted by created_at DESC. Write a zero-downtime Postgres migration.",
    reasoning:
      "EXPLAIN ANALYZE shows a sequential filter on status followed by an external merge sort. A partial composite B-tree index on (organization_id, status, created_at DESC) WHERE deleted_at IS NULL turns this into an index-only backward scan.",
    toolTitle: "Inspected schema.sql, created migration",
    filePath: "migrations/20261219_orders_composite_idx.sql",
    codeFile: "migrations/20261219_orders_composite_idx.sql",
    codeLang: "sql",
    code: SQL_INDEX_CODE,
    summary:
      "Created a `CONCURRENTLY` partial composite index matching the exact predicate and sort order. Zero table locks during rollout; p95 latency drops from ~840ms to `<15ms`.",
    secondUser: "Will Drizzle pick this up cleanly on next push?",
    secondReply:
      "Yes — added the matching `index()` declaration to `src/db/schema/orders.ts` so `drizzle-kit check` reports zero drift.",
    followUps: [
      "Verify EXPLAIN plan",
      "Estimate index size",
      "Generate rollback SQL",
    ],
    terminalCmd: "psql -f migrations/20261219_orders_composite_idx.sql",
    terminalOut: `CREATE INDEX CONCURRENTLY\nRows scanned: 0 (online)\nExecution time: 312.4 ms`,
    usedTokens: 34_800,
  },
  {
    id: "ratelimit",
    group: "Today",
    title: "Edge rate limiter in Next.js proxy.ts",
    userPrompt:
      "Add a sliding-window 120 req/min rate limiter to /api/* in proxy.ts and expose X-RateLimit-Remaining.",
    reasoning:
      "Next.js 16 uses src/proxy.ts instead of middleware.ts. Extracting client IP safely and returning 429 early avoids hitting downstream route handlers.",
    toolTitle: "Edited src/proxy.ts, ran unit tests",
    filePath: "src/proxy.ts",
    codeFile: "src/proxy.ts",
    codeLang: "ts",
    code: RATE_LIMIT_CODE,
    summary:
      "Wired the sliding-window check into `src/proxy.ts` with `429` short-circuiting and `X-RateLimit-Remaining` header propagation.",
    secondUser: "Should we also set Retry-After on 429 responses?",
    secondReply:
      "Added `Retry-After` computed from the remaining window TTL in seconds and covered it with an assertion in `src/proxy.test.ts`.",
    followUps: [
      "Bypass internal healthchecks",
      "Add Redis fallback",
      "Open pull request",
    ],
    terminalCmd: "pnpm test src/proxy.test.ts",
    terminalOut: `✓ allows requests under window (4ms)\n✓ returns 429 once limit exceeded (2ms)\n2 passed (2 total)`,
    usedTokens: 29_100,
  },
  {
    id: "tokens",
    group: "Previous 7 days",
    title: "Migrate semantic palette to OKLCH",
    userPrompt: "Convert hex surface tokens in globals.css to perceptual OKLCH.",
    reasoning: "Preserving contrast ratios across neutral and slate palettes.",
    toolTitle: "Updated globals.css & dark tokens",
    filePath: "src/app/globals.css",
    codeFile: "src/app/globals.css",
    codeLang: "css",
    code: `:root {\n  --background: oklch(1 0 0);\n  --foreground: oklch(0.145 0 0);\n  --primary: oklch(0.51 0.225 262.88);\n}`,
    summary:
      "Converted all `:root` and `.dark` color tokens to `OKLCH` while keeping contrast above `4.5:1`.",
    secondUser: "Any Safari rendering caveats?",
    secondReply:
      "Verified `color-mix(in oklab, ...)` across Safari 17+ and Chrome 125+ with identical rendering.",
    followUps: ["Export CSS variables", "Audit chart palette"],
    terminalCmd: "pnpm lint",
    terminalOut: `✓ ESLint passed (0 errors)`,
    usedTokens: 21_400,
  },
  {
    id: "webhook",
    group: "Previous 7 days",
    title: "Verify Stripe webhook HMAC signatures",
    userPrompt: "Harden /api/webhooks/stripe signature verification and idempotency.",
    reasoning: "Use raw request text before JSON parsing to verify HMAC digest.",
    toolTitle: "Edited route.ts, added idempotency key",
    filePath: "src/app/api/webhooks/stripe/route.ts",
    codeFile: "src/app/api/webhooks/stripe/route.ts",
    codeLang: "ts",
    code: `export async function POST(req: Request) {\n  const raw = await req.text()\n  const sig = req.headers.get("stripe-signature") ?? ""\n  const event = stripe.webhooks.constructEvent(raw, sig, secret)\n  await processOnce(event.id, event)\n  return Response.json({ received: true })\n}`,
    summary:
      "Switched to `req.text()` for signature verification and guarded event processing with an idempotency table.",
    secondUser: "Are duplicate retries returning 200?",
    secondReply:
      "Yes — already-processed event IDs short-circuit cleanly with `200 OK` so Stripe stops retrying.",
    followUps: ["Add replay CLI script", "Inspect webhook logs"],
    terminalCmd: "pnpm test webhooks",
    terminalOut: `✓ rejects invalid signature (3ms)\n✓ deduplicates retried event (2ms)\n2 passed (2 total)`,
    usedTokens: 25_600,
  },
] as const

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

function getPopupClassName(dark: boolean) {
  return cn(
    "font-sans",
    dark
      ? "dark bg-popover/95 text-popover-foreground ring-white/12"
      : "light bg-popover/96 text-popover-foreground ring-foreground/10"
  )
}

function renderInlineCode(text: string) {
  return text.split(/(`[^`]+`)/g).map((part, index) => {
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={index}
          className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[12.5px] text-foreground"
        >
          {part.slice(1, -1)}
        </code>
      )
    }
    return <React.Fragment key={index}>{part}</React.Fragment>
  })
}

/* -------------------------------------------------------------------------- */
/* Reusable Crisp Cards                                                       */
/* -------------------------------------------------------------------------- */

function AnalyticsCard({
  library,
  range,
  onRangeChange,
  chartHeight = "h-36",
}: {
  library: string
  range: "7d" | "30d"
  onRangeChange: (next: "7d" | "30d") => void
  chartHeight?: string
}) {
  const chartReady = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )
  const gradientId = React.useId().replace(/:/g, "")
  const weekly = range === "7d"
  const data = weekly ? WEEKLY_SERIES : MONTHLY_SERIES

  return (
    <Card size="sm" className="w-full">
      <CardHeader className="border-b border-border/60">
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <Glyph library={library} name="trend" size={15} className="text-primary" />
          Active users
        </CardTitle>
        <CardAction>
          <Tabs
            value={range}
            onValueChange={(v) => onRangeChange(v === "30d" ? "30d" : "7d")}
          >
            <TabsList className="h-7 p-0.5">
              <TabsTrigger value="7d" className="px-2 py-0 font-mono text-[11px]">
                7d
              </TabsTrigger>
              <TabsTrigger value="30d" className="px-2 py-0 font-mono text-[11px]">
                30d
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-col gap-3">
        <div className="flex items-baseline gap-2.5">
          <span className="font-heading text-3xl font-semibold tracking-tight tabular-nums">
            {weekly ? "2,848" : "11,256"}
          </span>
          <Badge variant="secondary" className="font-mono text-[11px] tabular-nums">
            <Glyph library={library} name="arrowUpRight" size={11} />
            {weekly ? "+18.6%" : "+24.3%"}
          </Badge>
        </div>

        {chartReady ? (
          <ChartContainer config={ANALYTICS_CONFIG} className={cn("w-full", chartHeight)}>
            <AreaChart data={data} margin={{ left: 4, right: 4, top: 6, bottom: 0 }}>
              <defs>
                <linearGradient id={`active-${gradientId}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-active)" stopOpacity={0.32} />
                  <stop offset="95%" stopColor="var(--color-active)" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
              <ChartTooltip content={<ChartTooltipContent indicator="dot" />} />
              <Area
                type="monotone"
                dataKey="returning"
                stroke="var(--color-returning)"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                fill="transparent"
                animationDuration={360}
              />
              <Area
                type="monotone"
                dataKey="active"
                stroke="var(--color-active)"
                strokeWidth={2.25}
                fill={`url(#active-${gradientId})`}
                animationDuration={360}
              />
            </AreaChart>
          </ChartContainer>
        ) : (
          <Skeleton className={cn("w-full rounded-2xl", chartHeight)} />
        )}
      </CardContent>
    </Card>
  )
}

function NotificationsCard({
  library,
  prefs,
  onToggle,
}: {
  library: string
  prefs: Record<string, boolean>
  onToggle: (key: string, next: boolean) => void
}) {
  return (
    <Card size="sm" className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <Glyph library={library} name="bell" size={15} className="text-primary" />
          Notifications
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ItemGroup className="gap-2">
          {NOTIFICATION_ITEMS.map((item) => {
            const checked = prefs[item.key] ?? true
            return (
              <Item key={item.key} variant="muted" size="xs">
                <ItemContent>
                  <ItemTitle className="text-xs font-medium">{item.title}</ItemTitle>
                </ItemContent>
                <ItemActions>
                  <Switch
                    size="sm"
                    checked={checked}
                    onCheckedChange={(next) => onToggle(item.key, next)}
                    aria-label={item.title}
                  />
                </ItemActions>
              </Item>
            )
          })}
        </ItemGroup>
      </CardContent>
    </Card>
  )
}

function PaymentMethodCard({
  library,
  method,
  onMethodChange,
}: {
  library: string
  method: string
  onMethodChange: (value: string) => void
}) {
  return (
    <Card size="sm" className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <Glyph library={library} name="shield" size={15} className="text-primary" />
          Payment method
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <RadioGroup
          value={method}
          onValueChange={(v) => onMethodChange(String(v))}
          className="grid grid-cols-3 gap-2"
        >
          {[
            { value: "card", label: "Card" },
            { value: "apple", label: "Apple Pay" },
            { value: "wire", label: "Wire" },
          ].map((opt) => (
            <label
              key={opt.value}
              className={cn(
                "flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl border px-2.5 py-2 text-xs font-medium transition-colors",
                method === opt.value
                  ? "border-primary bg-primary/8 text-foreground"
                  : "border-border/75 text-muted-foreground hover:text-foreground"
              )}
            >
              <RadioGroupItem value={opt.value} />
              <span>{opt.label}</span>
            </label>
          ))}
        </RadioGroup>

        <div className="grid grid-cols-[1fr_84px] gap-2">
          <Input defaultValue="4242 •••• •••• 4242" className="font-mono text-xs" />
          <Input defaultValue="09/28" className="font-mono text-xs" />
        </div>

        <Button size="sm" variant="secondary" className="w-full">
          Update billing
        </Button>
      </CardContent>
    </Card>
  )
}

function InviteCard({
  library,
  email,
  role,
  sendGuide,
  invited,
  popupStyle,
  dark,
  onEmailChange,
  onRoleChange,
  onSendGuideChange,
  onSubmit,
}: {
  library: string
  email: string
  role: string
  sendGuide: boolean
  invited: boolean
  popupStyle?: React.CSSProperties
  dark: boolean
  onEmailChange: (value: string) => void
  onRoleChange: (value: string) => void
  onSendGuideChange: (next: boolean) => void
  onSubmit: () => void
}) {
  const emailId = React.useId()
  const roleId = React.useId()
  const guideId = React.useId()

  return (
    <Card size="sm" className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <Glyph library={library} name="mail" size={15} className="text-primary" />
          Invite member
        </CardTitle>
      </CardHeader>

      <CardContent>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            onSubmit()
          }}
          className="flex flex-col gap-3.5"
        >
          <FieldGroup className="gap-3">
            <Field className="gap-1.5">
              <FieldLabel htmlFor={emailId} className="text-xs">
                Email
              </FieldLabel>
              <InputGroup>
                <InputGroupAddon>
                  <Glyph library={library} name="mail" size={14} />
                </InputGroupAddon>
                <InputGroupInput
                  id={emailId}
                  type="email"
                  required
                  value={email}
                  onChange={(e) => onEmailChange(e.target.value)}
                  placeholder="maya@acme.dev"
                />
              </InputGroup>
            </Field>

            <Field className="gap-1.5">
              <FieldLabel htmlFor={roleId} className="text-xs">
                Role
              </FieldLabel>
              <Select
                items={INVITE_ROLE_ITEMS}
                value={role}
                onValueChange={(v) => {
                  if (v) onRoleChange(v)
                }}
              >
                <SelectTrigger id={roleId} className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent style={popupStyle} className={getPopupClassName(dark)}>
                  <SelectGroup>
                    {INVITE_ROLE_ITEMS.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>

            <Field orientation="horizontal" className="gap-2">
              <Checkbox
                id={guideId}
                checked={sendGuide}
                onCheckedChange={(v) => onSendGuideChange(Boolean(v))}
              />
              <FieldLabel
                htmlFor={guideId}
                className="cursor-pointer text-xs font-normal text-muted-foreground"
              >
                Include starter CLI command
              </FieldLabel>
            </Field>
          </FieldGroup>

          <Button type="submit" size="sm" className="w-full">
            {invited ? "Invitation sent" : "Send invite"}
            <Glyph
              library={library}
              name={invited ? "check" : "arrowUpRight"}
              size={14}
              data-icon="inline-end"
            />
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

function StorageCard({
  library,
  storage,
  onStorageChange,
}: {
  library: string
  storage: number
  onStorageChange: (value: number) => void
}) {
  return (
    <Card size="sm" className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <Glyph library={library} name="storage" size={15} className="text-primary" />
          Storage quota
        </CardTitle>
        <CardAction>
          <Badge variant="secondary" className="font-mono text-xs tabular-nums">
            {storage} GB
          </Badge>
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-col gap-3">
        <Progress value={storage} aria-label="Storage usage" />
        <Slider
          aria-label="Storage quota"
          min={10}
          max={100}
          step={1}
          value={[storage]}
          formatValue={(v) => `${v} GB`}
          onValueChange={(next) => {
            const val = Array.isArray(next) ? next[0] : next
            if (typeof val === "number") onStorageChange(val)
          }}
        />
      </CardContent>
    </Card>
  )
}

function TwoFactorCard({
  library,
  otp,
  onOtpChange,
}: {
  library: string
  otp: string
  onOtpChange: (value: string) => void
}) {
  return (
    <Card size="sm" className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <Glyph library={library} name="shield" size={15} className="text-primary" />
          Verification code
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-3.5">
        <InputOTP maxLength={6} value={otp} onChange={onOtpChange}>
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
        <Button size="sm" className="w-full" disabled={otp.length < 6}>
          Verify device
        </Button>
      </CardContent>
    </Card>
  )
}

function QuickActionsCard({
  library,
  density,
  onDensityChange,
}: {
  library: string
  density: string
  onDensityChange: (next: string) => void
}) {
  return (
    <Card size="sm" className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <Glyph library={library} name="bolt" size={15} className="text-primary" />
          Quick actions
        </CardTitle>
        <CardAction>
          <KbdGroup>
            <Kbd className="h-5 min-w-5 px-1 text-[10px]">⌘</Kbd>
            <Kbd className="h-5 min-w-5 px-1 text-[10px]">K</Kbd>
          </KbdGroup>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm">
            <Glyph library={library} name="bolt" size={14} data-icon="inline-start" />
            Deploy
          </Button>
          <Button size="sm" variant="secondary">
            Preview
          </Button>
          <Button size="sm" variant="outline">
            Logs
          </Button>
          <Button size="sm" variant="destructive">
            Rollback
          </Button>
        </div>

        <ToggleGroup
          variant="outline"
          size="sm"
          spacing={0}
          value={[density]}
          onValueChange={(values) => {
            if (values.length > 0) {
              onDensityChange(values[values.length - 1])
            }
          }}
          className="w-full"
          aria-label="Layout density"
        >
          <ToggleGroupItem value="compact" className="flex-1 text-xs">
            Compact
          </ToggleGroupItem>
          <ToggleGroupItem value="balanced" className="flex-1 text-xs">
            Balanced
          </ToggleGroupItem>
          <ToggleGroupItem value="relaxed" className="flex-1 text-xs">
            Relaxed
          </ToggleGroupItem>
        </ToggleGroup>
      </CardContent>
    </Card>
  )
}

function TeamMembersCard({ library }: { library: string }) {
  const [filter, setFilter] = React.useState("")
  const list = React.useMemo(() => {
    const q = filter.trim().toLowerCase()
    if (!q) return TEAM_MEMBERS
    return TEAM_MEMBERS.filter(
      (m) =>
        m.name.toLowerCase().includes(q) || m.role.toLowerCase().includes(q)
    )
  }, [filter])

  return (
    <Card size="sm" className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <Glyph library={library} name="users" size={15} className="text-primary" />
          Team
        </CardTitle>
        <CardAction>
          <Badge variant="secondary" className="font-mono text-[11px]">
            {TEAM_MEMBERS.length}
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <InputGroup className="h-8">
          <InputGroupAddon>
            <SearchIcon className="size-3.5" />
          </InputGroupAddon>
          <InputGroupInput
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter members..."
            className="text-xs md:text-xs"
          />
        </InputGroup>

        <ItemGroup className="gap-1.5">
          {list.map((member, index) => (
            <Item key={member.handle} variant="muted" size="xs">
              <ItemMedia>
                <Avatar size="sm">
                  <AvatarFallback className="text-[11px] font-medium">
                    {member.initials}
                  </AvatarFallback>
                  {member.online ? <AvatarBadge /> : null}
                </Avatar>
              </ItemMedia>
              <ItemContent>
                <ItemTitle className="text-xs">{member.name}</ItemTitle>
                <ItemDescription className="font-mono text-[11px]">
                  {member.handle}
                </ItemDescription>
              </ItemContent>
              <ItemActions>
                <Badge
                  variant={index === 0 ? "default" : "outline"}
                  className="text-[10.5px]"
                >
                  {member.role}
                </Badge>
              </ItemActions>
            </Item>
          ))}
        </ItemGroup>
      </CardContent>
    </Card>
  )
}

function ReleaseCalendarCard({
  library,
  date,
  onDateChange,
}: {
  library: string
  date: Date | undefined
  onDateChange: (next: Date | undefined) => void
}) {
  return (
    <Card size="sm" className="w-full">
      <CardHeader className="pb-1">
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <Glyph library={library} name="sliders" size={15} className="text-primary" />
          Schedule
        </CardTitle>
        <CardAction>
          <Badge variant="outline" className="font-mono text-[11px]">
            Dec 19
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex justify-center pt-1">
        <Calendar
          mode="single"
          defaultMonth={STATIC_CALENDAR_DATE}
          today={STATIC_CALENDAR_DATE}
          selected={date}
          onSelect={onDateChange}
        />
      </CardContent>
    </Card>
  )
}

function EdgeStatusCard({ library }: { library: string }) {
  return (
    <Card size="sm" className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <Glyph library={library} name="bolt" size={15} className="text-primary" />
          Edge health
        </CardTitle>
        <CardAction>
          <Badge variant="secondary" className="font-mono text-[10.5px]">
            99.98%
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Alert>
          <Glyph library={library} name="check" size={14} />
          <AlertTitle className="text-xs">All systems operational</AlertTitle>
        </Alert>

        <div className="flex flex-col gap-2.5">
          {EDGE_REGIONS.map((region) => (
            <div key={region.id} className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium">{region.label}</span>
                <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                  {region.latency}
                </span>
              </div>
              <Progress value={region.load} aria-label={region.label} />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function InvoicesTableCard({
  library,
  selectedInvoice,
  onSelect,
}: {
  library: string
  selectedInvoice: string
  onSelect: (id: string) => void
}) {
  return (
    <Card size="sm" className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <Glyph library={library} name="trend" size={15} className="text-primary" />
          Recent invoices
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Workspace</TableHead>
              <TableHead className="text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {RECENT_INVOICES.slice(0, 4).map((row) => (
              <TableRow
                key={row.id}
                animated
                data-state={selectedInvoice === row.id ? "selected" : undefined}
                onClick={() => onSelect(row.id)}
                className="cursor-pointer"
              >
                <TableCell className="font-mono text-xs font-medium">
                  {row.id}
                </TableCell>
                <TableCell className="text-xs">{row.workspace}</TableCell>
                <TableCell className="text-right font-mono text-xs tabular-nums">
                  {row.amount}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

function ApiKeyCard({
  library,
  copied,
  onCopy,
}: {
  library: string
  copied: boolean
  onCopy: () => void
}) {
  const [rotate, setRotate] = React.useState(true)

  return (
    <Card size="sm" className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <Glyph library={library} name="shield" size={15} className="text-primary" />
          API key
        </CardTitle>
        <CardAction>
          <Badge variant="outline" className="font-mono text-[10.5px]">
            Live
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Input
            readOnly
            value="sk_live_98f2e4b01a7c4d3e"
            className="font-mono text-xs"
          />
          <Button size="sm" variant="outline" onClick={onCopy}>
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>

        <Item variant="muted" size="xs">
          <ItemContent>
            <ItemTitle className="text-xs font-medium">
              90-day auto rotation
            </ItemTitle>
          </ItemContent>
          <ItemActions>
            <Switch
              size="sm"
              checked={rotate}
              onCheckedChange={setRotate}
              aria-label="90-day auto rotation"
            />
          </ItemActions>
        </Item>
      </CardContent>
    </Card>
  )
}

function FaqCard({ library }: { library: string }) {
  return (
    <Card size="sm" className="w-full">
      <CardHeader className="pb-1">
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <Glyph library={library} name="sparkles" size={15} className="text-primary" />
          Billing &amp; access
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Accordion defaultValue={["seats"]} className="w-full">
          <AccordionItem value="seats">
            <AccordionTrigger className="py-2.5 text-xs">
              Seat-based proration
            </AccordionTrigger>
            <AccordionContent className="text-xs text-muted-foreground">
              Adding or removing editors prorates automatically on your next invoice.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="sso">
            <AccordionTrigger className="py-2.5 text-xs">
              SAML SSO &amp; SCIM
            </AccordionTrigger>
            <AccordionContent className="text-xs text-muted-foreground">
              Okta, Google Workspace, and Entra ID provisioning included on Scale.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="export">
            <AccordionTrigger className="py-2.5 text-xs">
              Audit log retention
            </AccordionTrigger>
            <AccordionContent className="text-xs text-muted-foreground">
              Export 365 days of workspace events in JSON or CSV anytime.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  )
}

function WebhooksCard({ library }: { library: string }) {
  const [active, setActive] = React.useState(true)
  return (
    <Card size="sm" className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <Glyph library={library} name="bolt" size={15} className="text-primary" />
          Webhooks
        </CardTitle>
        <CardAction>
          <Switch
            size="sm"
            checked={active}
            onCheckedChange={setActive}
            aria-label="Enable webhooks"
          />
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-2.5">
        <Input
          readOnly
          value="https://api.acme.dev/hooks/deploy"
          className="font-mono text-xs"
        />
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>200 OK · 48ms</span>
          <Badge variant="secondary" className="font-mono text-[10.5px]">
            3 events
          </Badge>
        </div>
      </CardContent>
    </Card>
  )
}

function EnvironmentCard({ library }: { library: string }) {
  return (
    <Card size="sm" className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <Glyph library={library} name="sliders" size={15} className="text-primary" />
          Environment
        </CardTitle>
        <CardAction>
          <Badge variant="outline" className="font-mono text-[10.5px]">
            Node 22
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ItemGroup className="gap-1.5">
          {[
            { key: "NEXT_PUBLIC_APP_URL", val: "acme.dev" },
            { key: "DATABASE_POOL_MAX", val: "24" },
            { key: "EDGE_CACHE_TTL", val: "3600s" },
          ].map((env) => (
            <Item key={env.key} variant="muted" size="xs">
              <ItemContent>
                <ItemTitle className="font-mono text-[11px]">{env.key}</ItemTitle>
              </ItemContent>
              <ItemActions>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {env.val}
                </span>
              </ItemActions>
            </Item>
          ))}
        </ItemGroup>
      </CardContent>
    </Card>
  )
}

function ActivityFeedCard({ library }: { library: string }) {
  return (
    <Card size="sm" className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <Glyph library={library} name="sparkles" size={15} className="text-primary" />
          Recent activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ItemGroup className="gap-1.5">
          {ACTIVITY_ITEMS.map((entry) => (
            <Item key={entry.title} variant="muted" size="xs">
              <ItemMedia>
                <Avatar size="sm" disableMotion>
                  <AvatarFallback className="text-[10px]">
                    {entry.initials}
                  </AvatarFallback>
                </Avatar>
              </ItemMedia>
              <ItemContent>
                <ItemTitle className="text-xs font-medium">{entry.title}</ItemTitle>
                <ItemDescription className="font-mono text-[10.5px]">
                  {entry.meta}
                </ItemDescription>
              </ItemContent>
              <ItemActions>
                <Badge variant="outline" className="font-mono text-[10px]">
                  {entry.badge}
                </Badge>
              </ItemActions>
            </Item>
          ))}
        </ItemGroup>
      </CardContent>
    </Card>
  )
}

function PermissionsCard({ library }: { library: string }) {
  const [perms, setPerms] = React.useState({
    deploy: true,
    billing: false,
    secrets: true,
    audit: true,
  })

  return (
    <Card size="sm" className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <Glyph library={library} name="shield" size={15} className="text-primary" />
          Access scopes
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-2.5">
        {(
          [
            { key: "deploy", label: "Deployments" },
            { key: "billing", label: "Billing admin" },
            { key: "secrets", label: "Env secrets" },
            { key: "audit", label: "Audit export" },
          ] as const
        ).map((item) => (
          <label
            key={item.key}
            className="flex cursor-pointer items-center gap-2 rounded-2xl border border-border/70 bg-muted/30 px-3 py-2 text-xs font-medium"
          >
            <Checkbox
              checked={perms[item.key]}
              onCheckedChange={(v) =>
                setPerms((prev) => ({ ...prev, [item.key]: Boolean(v) }))
              }
            />
            <span>{item.label}</span>
          </label>
        ))}
      </CardContent>
    </Card>
  )
}

function ResourceUsageCard({ library }: { library: string }) {
  return (
    <Card size="sm" className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <Glyph library={library} name="trend" size={15} className="text-primary" />
          Plan usage
        </CardTitle>
        <CardAction>
          <Badge variant="secondary" className="font-mono text-[10.5px]">
            Scale
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {[
          { label: "Bandwidth", meta: "684 GB / 1 TB", value: 68 },
          { label: "Build minutes", meta: "410 / 1,000", value: 41 },
          { label: "Edge invocations", meta: "4.2M / 5M", value: 84 },
        ].map((metric) => (
          <div key={metric.label} className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium">{metric.label}</span>
              <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                {metric.meta}
              </span>
            </div>
            <Progress value={metric.value} aria-label={metric.label} />
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

function TagsAndStatusCard({ library }: { library: string }) {
  const [channel, setChannel] = React.useState("stable")
  return (
    <Card size="sm" className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <Glyph library={library} name="sparkles" size={15} className="text-primary" />
          Release channels
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Tabs value={channel} onValueChange={(v) => setChannel(String(v))}>
          <TabsList className="grid h-8 w-full grid-cols-3 p-0.5">
            <TabsTrigger value="stable" className="py-0 text-xs">
              Stable
            </TabsTrigger>
            <TabsTrigger value="beta" className="py-0 text-xs">
              Beta
            </TabsTrigger>
            <TabsTrigger value="canary" className="py-0 text-xs">
              Canary
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex flex-wrap items-center gap-1.5">
          <Badge>v2.14.0</Badge>
          <Badge variant="secondary">Base UI</Badge>
          <Badge variant="outline">React 19</Badge>
          <Badge variant="outline">Tailwind v4</Badge>
        </div>
      </CardContent>
    </Card>
  )
}

/* -------------------------------------------------------------------------- */
/* Scene 2 Left Visual Artwork (Theme-Reactive Optical Illustration)          */
/* -------------------------------------------------------------------------- */

function AuthVisualArtwork({ dark }: { dark: boolean }) {
  return (
    <div
      className={cn(
        "relative hidden flex-col justify-between overflow-hidden border-r border-border/70 p-8 @3xl/preview:flex",
        dark ? "bg-zinc-950" : "bg-muted/45"
      )}
    >
      {/* Dynamic theme-reactive layered optical artwork */}
      <svg
        viewBox="0 0 900 900"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full"
      >
        <defs>
          <radialGradient id="auth-orb-1" cx="28%" cy="24%" r="58%">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity={dark ? 0.52 : 0.34} />
            <stop offset="55%" stopColor="var(--primary)" stopOpacity={dark ? 0.14 : 0.08} />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="auth-orb-2" cx="78%" cy="76%" r="56%">
            <stop offset="0%" stopColor="var(--chart-2)" stopOpacity={dark ? 0.45 : 0.32} />
            <stop offset="58%" stopColor="var(--chart-3)" stopOpacity={dark ? 0.14 : 0.08} />
            <stop offset="100%" stopColor="var(--chart-3)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="auth-ribbon" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity={dark ? 0.55 : 0.42} />
            <stop offset="50%" stopColor="var(--foreground)" stopOpacity={dark ? 0.18 : 0.12} />
            <stop offset="100%" stopColor="var(--chart-2)" stopOpacity={dark ? 0.48 : 0.35} />
          </linearGradient>
          <pattern id="auth-grid" width="36" height="36" patternUnits="userSpaceOnUse">
            <path
              d="M 36 0 L 0 0 0 36"
              fill="none"
              stroke="var(--foreground)"
              strokeOpacity={dark ? 0.065 : 0.055}
              strokeWidth="1"
            />
          </pattern>
        </defs>

        <rect width="900" height="900" fill="url(#auth-grid)" />
        <rect width="900" height="900" fill="url(#auth-orb-1)" />
        <rect width="900" height="900" fill="url(#auth-orb-2)" />

        {/* Architectural geometric rings */}
        <g fill="none" stroke="var(--foreground)" strokeOpacity={dark ? 0.14 : 0.1}>
          <circle cx="450" cy="450" r="150" strokeWidth="1.25" />
          <circle cx="450" cy="450" r="245" strokeWidth="1.1" strokeDasharray="6 8" />
          <circle cx="450" cy="450" r="340" strokeWidth="1" />
        </g>

        {/* Sculptural folded glass ribbon */}
        <path
          d="M -60 610 C 160 440, 290 220, 460 350 C 610 465, 700 280, 960 190 L 960 450 C 740 530, 610 680, 440 560 C 260 435, 140 690, -60 800 Z"
          fill="url(#auth-ribbon)"
        />

        {/* Crisp glass focal squircle */}
        <rect
          x="330"
          y="330"
          width="240"
          height="240"
          rx="64"
          fill="var(--background)"
          fillOpacity={dark ? 0.36 : 0.52}
          stroke="var(--foreground)"
          strokeOpacity={dark ? 0.18 : 0.14}
          strokeWidth="1.5"
        />
        <circle
          cx="450"
          cy="450"
          r="56"
          fill="var(--primary)"
          fillOpacity={dark ? 0.85 : 0.9}
        />
        <circle
          cx="450"
          cy="450"
          r="22"
          fill="var(--primary-foreground)"
          fillOpacity="0.92"
        />
      </svg>

      {/* Top minimal brand mark */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/70 px-3 py-1.5 backdrop-blur-md">
          <span className="size-2.5 rounded-full bg-primary" />
          <span className="text-xs font-semibold tracking-tight text-foreground">
            Velvet Studio
          </span>
        </div>
        <Badge
          variant="outline"
          className="bg-background/70 font-mono text-[11px] backdrop-blur-md"
        >
          v0.2
        </Badge>
      </div>

      {/* Bottom minimal editorial glass caption */}
      <div className="relative z-10 max-w-md rounded-3xl border border-border/70 bg-background/75 p-5 shadow-sm backdrop-blur-xl">
        <p className="font-heading text-lg font-semibold tracking-tight text-foreground">
          “Every interaction feels tactile, predictable, and effortless to theme.”
        </p>
        <div className="mt-3 flex items-center gap-2.5">
          <Avatar size="sm" disableMotion>
            <AvatarFallback className="text-[10px]">LC</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="text-xs font-medium text-foreground">Lea Chen</span>
            <span className="text-[11px] text-muted-foreground">
              Design Systems · Studio North
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Scene 4: Realistic Developer AI Chat Workspace (Scoped to Create Theme)    */
/* -------------------------------------------------------------------------- */

interface ExtraTurn {
  id: string
  user: string
  reply: string
}

function AiChatWorkspace({
  library,
  popupStyle,
  dark,
}: {
  library: string
  popupStyle?: React.CSSProperties
  dark: boolean
}) {
  const [threadId, setThreadId] = React.useState<string>(AI_THREADS[0].id)
  const [extraTurns, setExtraTurns] = React.useState<Record<string, ExtraTurn[]>>({})
  const [model, setModel] = React.useState("claude-sonnet-4")
  const [effort, setEffort] = React.useState<ReasoningEffort>("medium")
  const [fastMode, setFastMode] = React.useState(false)
  const [attachments, setAttachments] = React.useState<string[]>([
    "billing-cycle.tsx",
  ])
  const [draft, setDraft] = React.useState("")
  const [status, setStatus] = React.useState<PromptInputStatus>("ready")
  const [liked, setLiked] = React.useState(false)
  const [selectedFile, setSelectedFile] = React.useState(
    "src/components/pricing/billing-cycle.tsx"
  )
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const thread =
    AI_THREADS.find((item) => item.id === threadId) ?? AI_THREADS[0]
  const appended = extraTurns[thread.id] ?? []
  const popupClass = getPopupClassName(dark)

  const sendMessage = React.useCallback(
    (raw: string) => {
      const text = raw.trim()
      if (!text) return
      if (timerRef.current) clearTimeout(timerRef.current)

      setDraft("")
      setStatus("streaming")
      const id = `msg-${Date.now()}`
      setExtraTurns((prev) => ({
        ...prev,
        [thread.id]: [
          ...(prev[thread.id] ?? []),
          {
            id,
            user: text,
            reply: `Checked \`${thread.filePath}\` and verified there are no remaining regressions. Ready to commit or open a PR whenever you are.`,
          },
        ],
      }))
      timerRef.current = setTimeout(() => setStatus("ready"), 600)
    },
    [thread.id, thread.filePath]
  )

  return (
    <div className="flex h-full min-h-full w-full overflow-hidden bg-background">
      {/* Left Thread History Rail */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-muted/20 @3xl/preview:flex">
        <div className="flex items-center gap-2 border-b border-border/70 p-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setExtraTurns((prev) => ({ ...prev, [thread.id]: [] }))
              setDraft("")
            }}
            className="w-full justify-start gap-2 text-xs"
          >
            <PlusIcon className="size-3.5" />
            New thread
          </Button>
        </div>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-2.5">
          {(["Today", "Previous 7 days"] as const).map((group) => (
            <div key={group} className="flex flex-col gap-1">
              <span className="px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                {group}
              </span>
              {AI_THREADS.filter((t) => t.group === group).map((item) => {
                const active = item.id === thread.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setThreadId(item.id)
                      setSelectedFile(item.filePath)
                      setAttachments([item.filePath.split("/").pop() ?? "file.ts"])
                    }}
                    className={cn(
                      "w-full cursor-pointer truncate rounded-xl px-2.5 py-2 text-left text-xs transition-colors",
                      active
                        ? "bg-accent font-medium text-accent-foreground"
                        : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                    )}
                  >
                    {item.title}
                  </button>
                )
              })}
            </div>
          ))}

          {/* Pinned Workspace Files so left rail stays useful & balanced */}
          <div className="mt-auto flex flex-col gap-1.5 border-t border-border/60 pt-3">
            <span className="px-2.5 text-[11px] font-medium text-muted-foreground">
              Context files
            </span>
            {["billing-cycle.tsx", "proxy.ts", "next.config.ts"].map((file) => (
              <div
                key={file}
                className="flex items-center justify-between rounded-xl px-2.5 py-1.5 font-mono text-[11px] text-muted-foreground"
              >
                <span className="truncate">{file}</span>
                <span className="size-1.5 rounded-full bg-emerald-500" />
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2.5 border-t border-border/70 p-3">
          <Avatar size="sm" disableMotion>
            <AvatarFallback className="text-[10px]">AM</AvatarFallback>
            <AvatarBadge className="bg-emerald-500" />
          </Avatar>
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-xs font-medium">Alex Morgan</span>
            <span className="truncate font-mono text-[10.5px] text-muted-foreground">
              acme-web · main
            </span>
          </div>
        </div>
      </aside>

      {/* Center Conversation Stream + Docked Composer */}
      <div className="flex min-w-0 flex-1 flex-col bg-background">
        {/* Top Bar */}
        <div className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border/70 px-4 @2xl/preview:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <Glyph library={library} name="sparkles" size={15} className="text-primary" />
            <span className="truncate text-xs font-semibold text-foreground @xl/preview:text-sm">
              {thread.title}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Context
              usedTokens={thread.usedTokens}
              maxTokens={200_000}
              modelId={model}
              usage={{
                inputTokens: Math.round(thread.usedTokens * 0.58),
                cachedInputTokens: Math.round(thread.usedTokens * 0.26),
                reasoningTokens: Math.round(thread.usedTokens * 0.1),
                outputTokens: Math.round(thread.usedTokens * 0.06),
              }}
            >
              <ContextTrigger />
              <ContextContent
                side="bottom"
                align="end"
                style={popupStyle}
                className={popupClass}
              >
                <ContextHeader />
                <ContextBreakdown />
                <ContextFooter>
                  <span>Active branch</span>
                  <span className="font-mono text-foreground">main</span>
                </ContextFooter>
              </ContextContent>
            </Context>
          </div>
        </div>

        {/* Scrollable Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-6 @2xl/preview:px-8">
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
            {/* Turn 1: User */}
            <Message from="user" disableMotion>
              <MessageContent>{thread.userPrompt}</MessageContent>
            </Message>

            {/* Turn 1: Assistant */}
            <Message from="assistant" disableMotion>
              <div className="flex min-w-0 flex-1 flex-col gap-3.5">
                <Reasoning defaultOpen={false} duration={3}>
                  <ReasoningTrigger />
                  <ReasoningContent>{thread.reasoning}</ReasoningContent>
                </Reasoning>

                <ToolChain defaultOpen={false}>
                  <ToolChainTrigger>{thread.toolTitle}</ToolChainTrigger>
                  <ToolChainContent>
                    <ToolChainStep status="success">
                      <ToolCall name="Edited" status="success">
                        <ToolCallHeader
                          icon={<FolderGit2Icon className="text-sky-500" />}
                          summary={thread.filePath}
                          meta={
                            <span className="inline-flex gap-1">
                              <span className="text-emerald-600 dark:text-emerald-400">
                                +14
                              </span>
                              <span className="text-destructive">-6</span>
                            </span>
                          }
                        />
                      </ToolCall>
                    </ToolChainStep>
                    <ToolChainStep status="success">
                      <ToolCall name="Ran" status="success" durationMs={1840}>
                        <ToolCallHeader
                          icon={<TerminalIcon />}
                          summary={thread.terminalCmd}
                        />
                        <ToolCallContent>
                          <Terminal
                            command={thread.terminalCmd}
                            output={thread.terminalOut}
                            exitCode={0}
                            collapsible={false}
                          >
                            <TerminalHeader>
                              <TerminalTitle />
                              <TerminalActions>
                                <TerminalStatus />
                                <TerminalCopyButton />
                              </TerminalActions>
                            </TerminalHeader>
                            <TerminalContent maxHeight={140} />
                          </Terminal>
                        </ToolCallContent>
                      </ToolCall>
                    </ToolChainStep>
                  </ToolChainContent>
                </ToolChain>

                <MessageContent variant="flat" className="text-sm leading-relaxed">
                  <p>{renderInlineCode(thread.summary)}</p>
                </MessageContent>

                <CodeBlock code={thread.code} language={thread.codeLang}>
                  <CodeBlockHeader>
                    <CodeBlockTitle showIcon>{thread.codeFile}</CodeBlockTitle>
                    <CodeBlockActions>
                      <CodeBlockCopyButton copyLabel="Copy" copiedLabel="Copied" />
                    </CodeBlockActions>
                  </CodeBlockHeader>
                  <CodeBlockContent showLineNumbers />
                </CodeBlock>

                <Sources>
                  <SourcesTrigger count={2} />
                  <SourcesContent>
                    <SourceItem
                      index={1}
                      title={thread.codeFile}
                      href="#source-file"
                      domain="workspace"
                      excerpt="Patched source file verified in local production build."
                    />
                    <SourceItem
                      index={2}
                      title="Next.js 16 Cache Components Guide"
                      href="https://nextjs.org/docs"
                      domain="nextjs.org"
                      excerpt="Avoid non-deterministic Date reads during static prerender."
                    />
                  </SourcesContent>
                </Sources>

                <MessageActions>
                  <MessageCopyButton value={thread.summary} tooltip={false} />
                  <MessageAction
                    label="Regenerate"
                    title="Regenerate"
                    onClick={() => sendMessage("Re-verify edge cases")}
                  >
                    <RotateCcwIcon className="size-3.5" />
                  </MessageAction>
                  <MessageAction
                    label={liked ? "Liked" : "Helpful"}
                    title={liked ? "Liked" : "Helpful"}
                    onClick={() => setLiked((v) => !v)}
                    className={liked ? "text-primary" : undefined}
                  >
                    <ThumbsUpIcon className="size-3.5" />
                  </MessageAction>
                </MessageActions>
              </div>
            </Message>

            {/* Turn 2: Follow-up verification */}
            <Message from="user" disableMotion>
              <MessageContent>{thread.secondUser}</MessageContent>
            </Message>
            <Message from="assistant" disableMotion>
              <MessageContent variant="flat" className="text-sm leading-relaxed">
                <p>{renderInlineCode(thread.secondReply)}</p>
              </MessageContent>
            </Message>

            {/* User-submitted live follow-up turns */}
            {appended.map((turn) => (
              <React.Fragment key={turn.id}>
                <Message from="user" entrance="fly-in">
                  <MessageContent>{turn.user}</MessageContent>
                </Message>
                <Message from="assistant" entrance="fly-in">
                  <MessageContent variant="flat" className="text-sm leading-relaxed">
                    <p>{renderInlineCode(turn.reply)}</p>
                  </MessageContent>
                </Message>
              </React.Fragment>
            ))}

            <PromptSuggestions variant="pill">
              {thread.followUps.map((chip) => (
                <PromptSuggestion key={chip} onClick={() => sendMessage(chip)}>
                  {chip}
                </PromptSuggestion>
              ))}
            </PromptSuggestions>
          </div>
        </div>

        {/* Docked Prompt Composer */}
        <div className="shrink-0 border-t border-border/65 bg-background/95 px-4 py-3 @2xl/preview:px-8">
          <div className="mx-auto w-full max-w-3xl">
            <PromptInput
              status={status}
              onStop={() => {
                if (timerRef.current) clearTimeout(timerRef.current)
                setStatus("ready")
              }}
              onSubmit={(e) => {
                e.preventDefault()
                sendMessage(draft)
              }}
            >
              {attachments.length > 0 ? (
                <PromptInputAttachments>
                  {attachments.map((file) => (
                    <PromptInputAttachment
                      key={file}
                      name={file}
                      onRemove={() =>
                        setAttachments((prev) => prev.filter((f) => f !== file))
                      }
                    />
                  ))}
                </PromptInputAttachments>
              ) : null}

              <PromptInputTextarea
                aria-label="Message"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Ask a follow-up or describe the next change..."
                className="min-h-12"
              />

              <PromptInputToolbar>
                <PromptInputTools>
                  <ModelSelector
                    value={model}
                    modelLabel={MODEL_LABELS[model]}
                    onValueChange={setModel}
                    effort={effort}
                    defaultEffort="medium"
                    onEffortChange={setEffort}
                    fastMode={fastMode}
                    onFastModeChange={setFastMode}
                  >
                    <ModelSelectorTrigger tooltip={false} />
                    <ModelSelectorContent
                      searchable
                      style={popupStyle}
                      className={popupClass}
                    >
                      <ModelSelectorGroup label="Flagship">
                        <ModelSelectorItem
                          value="claude-sonnet-4"
                          name="Claude Sonnet 4"
                          description="Agentic coding & refactoring"
                          badge="Agent"
                          icon={<CpuIcon />}
                          keywords="anthropic claude"
                        />
                        <ModelSelectorItem
                          value="gemini-4-pro"
                          name="Gemini 4 Pro"
                          description="1M context & deep synthesis"
                          badge="1M"
                          icon={<SparklesIcon />}
                          keywords="google gemini"
                        />
                        <ModelSelectorItem
                          value="gpt-6.3-astra"
                          name="GPT-6.3 Astra"
                          description="Adaptive multi-step reasoning"
                          badge="New"
                          icon={<SparklesIcon />}
                          keywords="openai astra"
                        />
                      </ModelSelectorGroup>
                      <ModelSelectorGroup label="Fast">
                        <ModelSelectorItem
                          value="o4-mini"
                          name="o4-mini"
                          description="Quick checks & unit tests"
                          badge="Fast"
                          icon={<ZapIcon />}
                          keywords="openai fast"
                        />
                      </ModelSelectorGroup>
                    </ModelSelectorContent>
                  </ModelSelector>
                </PromptInputTools>
                <PromptInputSubmit />
              </PromptInputToolbar>
            </PromptInput>
          </div>
        </div>
      </div>

      {/* Right Workspace Inspector (Changed Files + Plan + Terminal + Checks on wide/fullscreen) */}
      <aside className="hidden w-80 shrink-0 flex-col gap-4 overflow-y-auto border-l border-border bg-muted/15 p-4 @6xl/preview:flex">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-semibold text-foreground">
              Changed files
            </span>
            <Badge variant="secondary" className="font-mono text-[10px]">
              3 files
            </Badge>
          </div>
          <FileTree
            defaultExpanded={["src", "src/components/pricing"]}
            selectedPath={selectedFile}
            onSelect={setSelectedFile}
          >
            <FileTreeFolder path="src" name="src">
              <FileTreeFolder path="src/components/pricing" name="pricing">
                <FileTreeFile
                  path="src/components/pricing/billing-cycle.tsx"
                  name="billing-cycle.tsx"
                  icon={<FileCode2Icon className="text-sky-500" />}
                  status="modified"
                  additions={14}
                  deletions={6}
                />
              </FileTreeFolder>
              <FileTreeFile
                path="src/proxy.ts"
                name="proxy.ts"
                icon={<FileCode2Icon className="text-sky-500" />}
                status="added"
                additions={28}
              />
              <FileTreeFile
                path="package.json"
                name="package.json"
                icon={<FileJsonIcon className="text-amber-500" />}
                status="modified"
                additions={2}
                deletions={1}
              />
            </FileTreeFolder>
          </FileTree>
        </div>

        <Plan defaultOpen completed className="rounded-2xl bg-card/70 shadow-none">
          <PlanHeader>
            <PlanTitle>Execution plan</PlanTitle>
          </PlanHeader>
          <PlanContent className="gap-1">
            <Task status="completed">
              <TaskTrigger>Trace prerender error</TaskTrigger>
              <TaskContent>
                <TaskItem status="completed">
                  <span>Located Date call in</span>
                  <TaskFile>billing-cycle.tsx</TaskFile>
                </TaskItem>
              </TaskContent>
            </Task>
            <Task status="completed">
              <TaskTrigger>Pin deterministic props</TaskTrigger>
              <TaskContent>
                <TaskItem status="completed">
                  <span>Passed defaultMonth &amp; today</span>
                </TaskItem>
              </TaskContent>
            </Task>
            <Task status="completed">
              <TaskTrigger>Verify production build</TaskTrigger>
              <TaskContent>
                <TaskItem status="completed">
                  <span>42/42 static pages green</span>
                </TaskItem>
              </TaskContent>
            </Task>
          </PlanContent>
        </Plan>

        <Terminal
          command={thread.terminalCmd}
          output={thread.terminalOut}
          exitCode={0}
          collapsible={false}
        >
          <TerminalHeader>
            <TerminalTitle />
            <TerminalActions>
              <TerminalStatus />
            </TerminalActions>
          </TerminalHeader>
          <TerminalContent maxHeight={160} />
        </Terminal>

        <Card size="sm" className="w-full">
          <CardHeader className="pb-1">
            <CardTitle className="text-xs font-semibold">Checks</CardTitle>
            <CardAction>
              <Badge variant="secondary" className="font-mono text-[10px]">
                4/4 pass
              </Badge>
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-1.5 text-xs">
            {[
              { name: "TypeScript", time: "1.8s" },
              { name: "ESLint", time: "0.9s" },
              { name: "Vitest", time: "2.1s" },
              { name: "Next build", time: "3.4s" },
            ].map((chk) => (
              <div
                key={chk.name}
                className="flex items-center justify-between rounded-xl bg-muted/40 px-2.5 py-1.5"
              >
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <span className="size-1.5 rounded-full bg-emerald-500" />
                  {chk.name}
                </span>
                <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
                  {chk.time}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </aside>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Main Scenes Switcher                                                       */
/* -------------------------------------------------------------------------- */

export function Scenes({
  scene,
  library,
  popupStyle,
  dark = false,
}: {
  scene: number
  library: string
  popupStyle?: React.CSSProperties
  dark?: boolean
}) {
  const { disabled: motionDisabled } = useVelvetMotion()
  const gentle = useVelvetSpring("gentle")

  // Shared interactive state
  const [range, setRange] = React.useState<"7d" | "30d">("7d")
  const [storage, setStorage] = React.useState(62)
  const [density, setDensity] = React.useState("balanced")
  const [paymentMethod, setPaymentMethod] = React.useState("card")
  const [otp, setOtp] = React.useState("4829")
  const [releaseDate, setReleaseDate] = React.useState<Date | undefined>(
    STATIC_CALENDAR_DATE
  )
  const [prefs, setPrefs] = React.useState<Record<string, boolean>>({
    releases: true,
    activity: false,
    digest: true,
  })

  // Invite form state
  const [inviteEmail, setInviteEmail] = React.useState("")
  const [inviteRole, setInviteRole] = React.useState("editor")
  const [sendGuide, setSendGuide] = React.useState(true)
  const [invited, setInvited] = React.useState(false)

  // Dashboard / Settings state
  const [selectedInvoice, setSelectedInvoice] = React.useState("INV-2041")
  const [tokenCopied, setTokenCopied] = React.useState(false)
  const [settingsTab, setSettingsTab] = React.useState("general")

  // Auth state
  const [authMode, setAuthMode] = React.useState<"signin" | "signup">("signin")
  const [authEmail, setAuthEmail] = React.useState("")
  const [authPassword, setAuthPassword] = React.useState("")
  const [authName, setAuthName] = React.useState("")
  const [rememberMe, setRememberMe] = React.useState(true)
  const [authDone, setAuthDone] = React.useState(false)

  // Settings form state
  const [workspaceName, setWorkspaceName] = React.useState("Studio North")
  const [workspaceSlug, setWorkspaceSlug] = React.useState("studio-north")
  const [workspaceRegion, setWorkspaceRegion] = React.useState("iad1")
  const [strictSso, setStrictSso] = React.useState(true)
  const [saved, setSaved] = React.useState(false)

  const togglePref = React.useCallback((key: string, next: boolean) => {
    setPrefs((prev) => ({ ...prev, [key]: next }))
    setSaved(false)
  }, [])

  // Scene 4 (AI Chat) — full-bleed app shell filling 100% height edge-to-edge
  if (scene === 4) {
    return (
      <motion.div
        key="scene-ai-chat"
        initial={motionDisabled ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={motionDisabled ? { duration: 0 } : gentle}
        className="h-full w-full"
      >
        <AiChatWorkspace library={library} popupStyle={popupStyle} dark={dark} />
      </motion.div>
    )
  }

  // Scene 2 (Authentication) — full-bleed edge-to-edge split screen
  if (scene === 2) {
    return (
      <motion.div
        key="scene-auth"
        initial={motionDisabled ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={motionDisabled ? { duration: 0 } : gentle}
        className="grid min-h-full w-full grid-cols-1 @3xl/preview:grid-cols-[1.15fr_1fr]"
      >
        <AuthVisualArtwork dark={dark} />

        <div className="flex min-h-full w-full items-center justify-center p-5 @xl/preview:p-8">
          <Card className="w-full max-w-md">
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <span className="flex size-9 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-xs">
                  <Glyph library={library} name="shield" size={18} />
                </span>
                <Badge variant="outline" className="font-mono text-[10.5px]">
                  OAuth 2.1
                </Badge>
              </div>
              <CardTitle className="pt-2 text-xl">
                {authMode === "signin" ? "Sign in" : "Create account"}
              </CardTitle>
            </CardHeader>

            <CardContent className="flex flex-col gap-4">
              <Tabs
                value={authMode}
                onValueChange={(v) => {
                  setAuthMode(v === "signup" ? "signup" : "signin")
                  setAuthDone(false)
                }}
                className="w-full"
              >
                <TabsList className="grid h-9 w-full grid-cols-2">
                  <TabsTrigger value="signin" className="text-xs">
                    Sign in
                  </TabsTrigger>
                  <TabsTrigger value="signup" className="text-xs">
                    Sign up
                  </TabsTrigger>
                </TabsList>
              </Tabs>

              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  setAuthDone(true)
                }}
                className="flex flex-col gap-4"
              >
                <FieldGroup className="gap-3.5">
                  {authMode === "signup" ? (
                    <Field className="gap-1.5">
                      <FieldLabel htmlFor="vc-auth-name" className="text-xs">
                        Name
                      </FieldLabel>
                      <Input
                        id="vc-auth-name"
                        required
                        value={authName}
                        onChange={(e) => {
                          setAuthName(e.target.value)
                          setAuthDone(false)
                        }}
                        placeholder="Alex Morgan"
                      />
                    </Field>
                  ) : null}

                  <Field className="gap-1.5">
                    <FieldLabel htmlFor="vc-auth-email" className="text-xs">
                      Email
                    </FieldLabel>
                    <Input
                      id="vc-auth-email"
                      type="email"
                      required
                      value={authEmail}
                      onChange={(e) => {
                        setAuthEmail(e.target.value)
                        setAuthDone(false)
                      }}
                      placeholder="alex@acme.dev"
                    />
                  </Field>

                  <Field className="gap-1.5">
                    <FieldLabel htmlFor="vc-auth-password" className="text-xs">
                      Password
                    </FieldLabel>
                    <Input
                      id="vc-auth-password"
                      type="password"
                      autoComplete="off"
                      required
                      value={authPassword}
                      onChange={(e) => {
                        setAuthPassword(e.target.value)
                        setAuthDone(false)
                      }}
                      placeholder="••••••••"
                    />
                  </Field>

                  <Field orientation="horizontal" className="gap-2">
                    <Checkbox
                      id="vc-auth-remember"
                      checked={rememberMe}
                      onCheckedChange={(v) => setRememberMe(Boolean(v))}
                    />
                    <FieldLabel
                      htmlFor="vc-auth-remember"
                      className="cursor-pointer text-xs font-normal text-muted-foreground"
                    >
                      Keep signed in
                    </FieldLabel>
                  </Field>
                </FieldGroup>

                <Button type="submit" className="w-full">
                  {authDone
                    ? "Authenticated"
                    : authMode === "signin"
                      ? "Continue"
                      : "Create workspace"}
                  <Glyph
                    library={library}
                    name={authDone ? "check" : "arrowUpRight"}
                    size={15}
                    data-icon="inline-end"
                  />
                </Button>

                <FieldSeparator className="text-xs">or</FieldSeparator>

                <div className="grid grid-cols-2 gap-2.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setAuthDone(true)}
                  >
                    GitHub
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setAuthDone(true)}
                  >
                    Passkey
                  </Button>
                </div>
              </form>
            </CardContent>

            <Separator className="bg-border/60" />

            <CardFooter className="justify-between pt-3.5 text-xs text-muted-foreground">
              <span>Hardware key ready</span>
              <KbdGroup>
                <Kbd className="h-5 min-w-5 px-1 text-[10px]">⌘</Kbd>
                <Kbd className="h-5 min-w-5 px-1 text-[10px]">⏎</Kbd>
              </KbdGroup>
            </CardFooter>
          </Card>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      key={scene}
      initial={motionDisabled ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={motionDisabled ? { duration: 0 } : gentle}
      className="flex min-h-full w-full flex-col gap-4 p-4 @xl/preview:p-5"
    >
      {/* Scene 0: Packed 4-Col (wide) / 3-Col (desktop) / 2-Col (tablet) Bento */}
      {scene === 0 ? (
        <div className="grid w-full grid-cols-1 items-start gap-4 @2xl/preview:grid-cols-2 @4xl/preview:grid-cols-3 @6xl/preview:grid-cols-4">
          {/* Column 1 */}
          <div className="flex w-full flex-col gap-4">
            <AnalyticsCard
              library={library}
              range={range}
              onRangeChange={setRange}
            />
            <NotificationsCard
              library={library}
              prefs={prefs}
              onToggle={togglePref}
            />
            <PaymentMethodCard
              library={library}
              method={paymentMethod}
              onMethodChange={setPaymentMethod}
            />
            <EnvironmentCard library={library} />
            <TagsAndStatusCard library={library} />
          </div>

          {/* Column 2 */}
          <div className="flex w-full flex-col gap-4">
            <InviteCard
              library={library}
              email={inviteEmail}
              role={inviteRole}
              sendGuide={sendGuide}
              invited={invited}
              popupStyle={popupStyle}
              dark={dark}
              onEmailChange={(v) => {
                setInviteEmail(v)
                setInvited(false)
              }}
              onRoleChange={(v) => {
                setInviteRole(v)
                setInvited(false)
              }}
              onSendGuideChange={(v) => {
                setSendGuide(v)
                setInvited(false)
              }}
              onSubmit={() => setInvited(true)}
            />
            <StorageCard
              library={library}
              storage={storage}
              onStorageChange={setStorage}
            />
            <TwoFactorCard library={library} otp={otp} onOtpChange={setOtp} />
            <QuickActionsCard
              library={library}
              density={density}
              onDensityChange={setDensity}
            />
            <ActivityFeedCard library={library} />
          </div>

          {/* Column 3 */}
          <div className="flex w-full flex-col gap-4">
            <TeamMembersCard library={library} />
            <ReleaseCalendarCard
              library={library}
              date={releaseDate}
              onDateChange={setReleaseDate}
            />
            <EdgeStatusCard library={library} />
            <PermissionsCard library={library} />
          </div>

          {/* Column 4: 4th column at @6xl, balanced 3-col grid row at @4xl */}
          <div className="flex w-full flex-col gap-4 @4xl/preview:col-span-3 @4xl/preview:grid @4xl/preview:grid-cols-3 @4xl/preview:items-start @6xl/preview:col-span-1 @6xl/preview:flex @6xl/preview:items-stretch">
            <InvoicesTableCard
              library={library}
              selectedInvoice={selectedInvoice}
              onSelect={setSelectedInvoice}
            />
            <ApiKeyCard
              library={library}
              copied={tokenCopied}
              onCopy={() => setTokenCopied(true)}
            />
            <FaqCard library={library} />
            <WebhooksCard library={library} />
            <div className="@4xl/preview:col-span-2 @6xl/preview:col-span-1">
              <ResourceUsageCard library={library} />
            </div>
          </div>
        </div>
      ) : null}

      {/* Scene 1: Full-Canvas Dashboard */}
      {scene === 1 ? (
        <div className="flex w-full flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <h2 className="font-heading text-xl font-semibold tracking-tight">
                Overview
              </h2>
              <Badge variant="outline" className="font-mono text-[11px]">
                Production
              </Badge>
            </div>

            <div className="flex items-center gap-2">
              <ButtonGroup>
                <Button
                  size="sm"
                  variant={range === "7d" ? "secondary" : "outline"}
                  onClick={() => setRange("7d")}
                >
                  7d
                </Button>
                <Button
                  size="sm"
                  variant={range === "30d" ? "secondary" : "outline"}
                  onClick={() => setRange("30d")}
                >
                  30d
                </Button>
              </ButtonGroup>
              <Button size="sm">
                <Glyph library={library} name="bolt" size={14} data-icon="inline-start" />
                Deploy
              </Button>
            </div>
          </div>

          <div className="grid w-full grid-cols-1 gap-3 @xl/preview:grid-cols-2 @4xl/preview:grid-cols-4">
            {[
              {
                label: "Workspaces",
                value: range === "7d" ? "1,420" : "4,890",
                delta: "+14.2%",
                glyph: "bolt" as const,
              },
              {
                label: "CLI installs",
                value: range === "7d" ? "8,940" : "34,120",
                delta: "+22.8%",
                glyph: "trend" as const,
              },
              {
                label: "Median build",
                value: "412ms",
                delta: "-18%",
                glyph: "sparkles" as const,
              },
              {
                label: "Uptime",
                value: "99.98%",
                delta: "0 alerts",
                glyph: "shield" as const,
              },
            ].map((kpi) => (
              <Card key={kpi.label} size="sm" className="w-full gap-1.5 py-3.5">
                <CardContent className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{kpi.label}</span>
                    <Glyph
                      library={library}
                      name={kpi.glyph}
                      size={14}
                      className="text-primary"
                    />
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-heading text-2xl font-semibold tracking-tight tabular-nums">
                      {kpi.value}
                    </span>
                    <Badge
                      variant="secondary"
                      className="font-mono text-[10.5px] tabular-nums"
                    >
                      {kpi.delta}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid w-full grid-cols-1 items-start gap-4 @3xl/preview:grid-cols-[1.6fr_1fr]">
            <AnalyticsCard
              library={library}
              range={range}
              onRangeChange={setRange}
              chartHeight="h-48"
            />
            <TeamMembersCard library={library} />
          </div>

          <div className="grid w-full grid-cols-1 items-start gap-4 @3xl/preview:grid-cols-[1.6fr_1fr]">
            <div className="flex w-full flex-col gap-4">
              <Card size="sm" className="w-full">
                <Tabs defaultValue="invoices" className="w-full">
                  <CardHeader className="border-b border-border/60">
                    <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                      <Glyph library={library} name="bolt" size={15} className="text-primary" />
                      Billing &amp; traffic
                    </CardTitle>
                    <CardAction>
                      <TabsList className="h-7 p-0.5">
                        <TabsTrigger value="invoices" className="px-2.5 py-0 text-xs">
                          Invoices
                        </TabsTrigger>
                        <TabsTrigger value="traffic" className="px-2.5 py-0 text-xs">
                          Traffic
                        </TabsTrigger>
                      </TabsList>
                    </CardAction>
                  </CardHeader>

                  <CardContent>
                    <TabsContent value="invoices" className="pt-1">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Invoice</TableHead>
                            <TableHead>Workspace</TableHead>
                            <TableHead>Plan</TableHead>
                            <TableHead className="text-right">Amount</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {RECENT_INVOICES.map((row) => (
                            <TableRow
                              key={row.id}
                              animated
                              data-state={
                                selectedInvoice === row.id ? "selected" : undefined
                              }
                              onClick={() => setSelectedInvoice(row.id)}
                              className="cursor-pointer"
                            >
                              <TableCell className="font-mono text-xs font-medium">
                                {row.id}
                              </TableCell>
                              <TableCell className="text-xs">{row.workspace}</TableCell>
                              <TableCell>
                                <Badge
                                  variant="outline"
                                  disableMotion
                                  className="text-[10.5px]"
                                >
                                  {row.tier}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right font-mono text-xs tabular-nums">
                                {row.amount}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TabsContent>

                    <TabsContent value="traffic" className="flex flex-col gap-3.5 pt-1">
                      {TRAFFIC_SOURCES.map((source) => (
                        <div key={source.name} className="flex flex-col gap-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium">{source.name}</span>
                            <span className="font-mono tabular-nums">
                              {source.share}%
                            </span>
                          </div>
                          <Progress value={source.share} aria-label={source.name} />
                        </div>
                      ))}
                    </TabsContent>
                  </CardContent>
                </Tabs>
              </Card>

              <div className="grid grid-cols-1 gap-4 @2xl/preview:grid-cols-2">
                <ActivityFeedCard library={library} />
                <ResourceUsageCard library={library} />
              </div>
            </div>

            <div className="flex w-full flex-col gap-4">
              <StorageCard
                library={library}
                storage={storage}
                onStorageChange={setStorage}
              />
              <EdgeStatusCard library={library} />
              <QuickActionsCard
                library={library}
                density={density}
                onDensityChange={setDensity}
              />
            </div>
          </div>
        </div>
      ) : null}

      {/* Scene 3: Packed Full-Canvas Workspace Settings */}
      {scene === 3 ? (
        <div className="flex w-full flex-1 flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <h2 className="font-heading text-xl font-semibold tracking-tight">
                Settings
              </h2>
              <Badge variant={saved ? "default" : "outline"} className="font-mono text-xs">
                {saved ? "Saved" : "Unsaved"}
              </Badge>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setWorkspaceName("Studio North")
                  setWorkspaceSlug("studio-north")
                  setWorkspaceRegion("iad1")
                  setStrictSso(true)
                  setSaved(false)
                }}
              >
                Revert
              </Button>
              <Button size="sm" onClick={() => setSaved(true)}>
                <Glyph
                  library={library}
                  name={saved ? "check" : "bolt"}
                  size={14}
                  data-icon="inline-start"
                />
                {saved ? "Saved" : "Save"}
              </Button>
            </div>
          </div>

          <div className="grid w-full flex-1 grid-cols-1 items-start gap-4 @3xl/preview:grid-cols-[220px_1fr]">
            {/* Full-Height Left Settings Rail */}
            <aside className="flex w-full flex-col gap-4 @3xl/preview:sticky @3xl/preview:top-4">
              <Card size="sm" className="w-full p-2.5">
                <nav className="flex flex-row gap-1 overflow-x-auto @3xl/preview:flex-col @3xl/preview:gap-3">
                  {SETTINGS_NAV_GROUPS.map((section) => (
                    <div
                      key={section.group}
                      className="flex flex-row gap-1 @3xl/preview:flex-col @3xl/preview:gap-0.5"
                    >
                      <span className="hidden px-2.5 py-1 text-[10.5px] font-semibold tracking-wider text-muted-foreground/80 uppercase @3xl/preview:block">
                        {section.group}
                      </span>
                      {section.items.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSettingsTab(item.id)}
                          className={cn(
                            "cursor-pointer rounded-xl px-2.5 py-1.5 text-left text-xs font-medium whitespace-nowrap transition-colors",
                            settingsTab === item.id
                              ? "bg-accent text-accent-foreground"
                              : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                          )}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  ))}
                </nav>
              </Card>

              <div className="hidden flex-col gap-4 @3xl/preview:flex">
                <ResourceUsageCard library={library} />
                <TagsAndStatusCard library={library} />
              </div>
            </aside>

            {/* Dense Full-Canvas Settings Component Grid */}
            <div className="grid w-full grid-cols-1 items-start gap-4 @2xl/preview:grid-cols-2 @5xl/preview:grid-cols-3">
              {/* Settings Col 1 */}
              <div className="flex w-full flex-col gap-4">
                <Card size="sm" className="w-full">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                      <Glyph library={library} name="sliders" size={15} className="text-primary" />
                      Workspace
                    </CardTitle>
                  </CardHeader>

                  <CardContent>
                    <FieldGroup className="gap-3.5">
                      <Field className="gap-1.5">
                        <FieldLabel htmlFor="vc-ws-name" className="text-xs">
                          Name
                        </FieldLabel>
                        <Input
                          id="vc-ws-name"
                          value={workspaceName}
                          onChange={(e) => {
                            setWorkspaceName(e.target.value)
                            setSaved(false)
                          }}
                        />
                      </Field>

                      <Field className="gap-1.5">
                        <FieldLabel htmlFor="vc-ws-slug" className="text-xs">
                          URL slug
                        </FieldLabel>
                        <InputGroup>
                          <InputGroupAddon>
                            <InputGroupText className="font-mono text-xs">
                              acme.dev/
                            </InputGroupText>
                          </InputGroupAddon>
                          <InputGroupInput
                            id="vc-ws-slug"
                            value={workspaceSlug}
                            onChange={(e) => {
                              setWorkspaceSlug(e.target.value)
                              setSaved(false)
                            }}
                            className="font-mono text-xs"
                          />
                        </InputGroup>
                      </Field>

                      <Field className="gap-1.5">
                        <FieldLabel htmlFor="vc-ws-region" className="text-xs">
                          Primary region
                        </FieldLabel>
                        <Select
                          items={WORKSPACE_REGION_ITEMS}
                          value={workspaceRegion}
                          onValueChange={(v) => {
                            if (v) {
                              setWorkspaceRegion(v)
                              setSaved(false)
                            }
                          }}
                        >
                          <SelectTrigger id="vc-ws-region" className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent
                            style={popupStyle}
                            className={getPopupClassName(dark)}
                          >
                            <SelectGroup>
                              {WORKSPACE_REGION_ITEMS.map((item) => (
                                <SelectItem key={item.value} value={item.value}>
                                  {item.label}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      </Field>

                      <Item variant="outline" size="xs">
                        <ItemContent>
                          <ItemTitle className="text-xs">Enforce SAML SSO</ItemTitle>
                        </ItemContent>
                        <ItemActions>
                          <Switch
                            size="sm"
                            checked={strictSso}
                            onCheckedChange={(v) => {
                              setStrictSso(v)
                              setSaved(false)
                            }}
                            aria-label="Enforce SAML SSO"
                          />
                        </ItemActions>
                      </Item>
                    </FieldGroup>
                  </CardContent>
                </Card>

                <TeamMembersCard library={library} />
                <EnvironmentCard library={library} />
                <PermissionsCard library={library} />
              </div>

              {/* Settings Col 2 */}
              <div className="flex w-full flex-col gap-4">
                <NotificationsCard
                  library={library}
                  prefs={prefs}
                  onToggle={togglePref}
                />
                <StorageCard
                  library={library}
                  storage={storage}
                  onStorageChange={(v) => {
                    setStorage(v)
                    setSaved(false)
                  }}
                />
                <EdgeStatusCard library={library} />
                <QuickActionsCard
                  library={library}
                  density={density}
                  onDensityChange={setDensity}
                />
                <ActivityFeedCard library={library} />
              </div>

              {/* Settings Col 3 */}
              <div className="flex w-full flex-col gap-4 @2xl/preview:col-span-2 @5xl/preview:col-span-1">
                <ApiKeyCard
                  library={library}
                  copied={tokenCopied}
                  onCopy={() => setTokenCopied(true)}
                />
                <PaymentMethodCard
                  library={library}
                  method={paymentMethod}
                  onMethodChange={setPaymentMethod}
                />
                <WebhooksCard library={library} />
                <TwoFactorCard library={library} otp={otp} onOtpChange={setOtp} />
                <InvoicesTableCard
                  library={library}
                  selectedInvoice={selectedInvoice}
                  onSelect={setSelectedInvoice}
                />
                <FaqCard library={library} />
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </motion.div>
  )
}
