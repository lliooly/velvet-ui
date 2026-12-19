"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CheckIcon,
  CpuIcon,
  FileCode2Icon,
  FileJsonIcon,
  PlayIcon,
  RotateCcwIcon,
  SendIcon,
  SparklesIcon,
  ZapIcon,
} from "lucide-react"
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"

import { useSiteTranslations } from "@/data/site-i18n"
import { type ColorModeId } from "@/lib/color-mode"
import { Avatar, AvatarBadge, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { ColorModeSwatches } from "@/components/ui/color-mode-picker"
import { ModeSwitcher } from "@/components/ui/dark-mode"
import {
  FileTree,
  FileTreeFile,
  FileTreeFolder,
} from "@/components/ui/file-tree"
import { Input } from "@/components/ui/input"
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
  ItemTitle,
} from "@/components/ui/item"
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
  PlanDescription,
  PlanFooter,
  PlanHeader,
  PlanTitle,
} from "@/components/ui/plan"
import { Progress } from "@/components/ui/progress"
import { ProgressiveBlur } from "@/components/ui/progressive-blur"
import {
  PromptInput,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
} from "@/components/ui/prompt-input"
import {
  PromptSuggestion,
  PromptSuggestions,
} from "@/components/ui/prompt-suggestions"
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
import { Skeleton } from "@/components/ui/skeleton"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Task,
  TaskContent,
  TaskFile,
  TaskItem,
  TaskTrigger,
  type TaskStatus,
} from "@/components/ui/task"
import { toast } from "@/components/ui/toast"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

const emptySubscribe = () => () => {}

const WEEKLY_DATA = [
  { label: "Mon", sessions: 340, returning: 210 },
  { label: "Tue", sessions: 428, returning: 264 },
  { label: "Wed", sessions: 392, returning: 248 },
  { label: "Thu", sessions: 518, returning: 325 },
  { label: "Fri", sessions: 594, returning: 382 },
  { label: "Sat", sessions: 648, returning: 422 },
  { label: "Sun", sessions: 736, returning: 492 },
]

const MONTHLY_DATA = [
  { label: "W1", sessions: 2140, returning: 1380 },
  { label: "W2", sessions: 2620, returning: 1710 },
  { label: "W3", sessions: 2940, returning: 1980 },
  { label: "W4", sessions: 3720, returning: 2540 },
]

const CHART_CONFIG = {
  sessions: {
    label: "Sessions",
    color: "var(--primary)",
  },
  returning: {
    label: "Returning",
    color: "var(--muted-foreground)",
  },
} satisfies ChartConfig

const MODEL_LABELS: Record<string, string> = {
  "gemini-4-pro": "Gemini 4 Pro",
  "claude-sonnet-4": "Claude Sonnet 4",
  "gpt-6.3-astra": "GPT-6.3 Astra",
  "o4-mini": "o4-mini",
}

const AI_SUGGESTIONS = [
  "Compare gentle vs bouncy springs",
  "Generate a ProgressiveBlur header",
  "Add dark mode radial transition",
] as const

const PLAN_TASKS = [
  {
    title: "Calibrate global spring presets",
    label: "Shared presets exported from",
    file: "motion.tsx",
  },
  {
    title: "Ship 19 AI Elements components",
    label: "Reasoning, Plan, ToolCall in",
    file: "components/ui",
  },
  {
    title: "Verify zero registry drift",
    label: "Validated manifests across",
    file: "registry.json",
  },
] as const

const TEAM_MEMBERS = [
  {
    initials: "AL",
    name: "Alex Lin",
    email: "alex@velvet.sh",
    role: "Owner",
    online: true,
  },
  {
    initials: "MR",
    name: "Maya Rivera",
    email: "maya@velvet.sh",
    role: "Editor",
    online: true,
  },
  {
    initials: "SC",
    name: "Sofia Chen",
    email: "sofia@velvet.sh",
    role: "Viewer",
    online: false,
  },
] as const

const ROLE_OPTIONS = [
  { value: "editor", label: "Editor", dot: "bg-primary" },
  { value: "admin", label: "Admin", dot: "bg-emerald-500" },
  { value: "viewer", label: "Viewer", dot: "bg-muted-foreground" },
] as const

const INITIAL_CALENDAR_DATE = new Date(2026, 11, 19)

export function LandingPageClient() {
  const t = useSiteTranslations("landing")
  const tAppearance = useSiteTranslations("appearance")
  const tColor = useSiteTranslations("colorMode")

  // Hydration-safe guard for Recharts
  const chartReady = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )
  const gradientId = React.useId().replace(/:/g, "")

  // Column 1 interactive state
  const [targetPct, setTargetPct] = React.useState(68)
  const [springsOn, setSpringsOn] = React.useState(true)
  const [sheenOn, setSheenOn] = React.useState(true)
  const [presetMode, setPresetMode] = React.useState<string>("velvet")
  const [otp, setOtp] = React.useState("4829")

  // Column 2 interactive state
  const [model, setModel] = React.useState("gemini-4-pro")
  const [effort, setEffort] = React.useState<ReasoningEffort>("medium")
  const [fastMode, setFastMode] = React.useState(false)
  const [promptText, setPromptText] = React.useState("")
  const [planDoneCount, setPlanDoneCount] = React.useState(2)
  const [selectedFile, setSelectedFile] = React.useState("src/lib/motion.tsx")

  // Column 3 interactive state
  const [chartRange, setChartRange] = React.useState<"7d" | "30d">("7d")
  const [inviteEmail, setInviteEmail] = React.useState("")
  const [inviteRole, setInviteRole] = React.useState("editor")
  const [calendarDate, setCalendarDate] = React.useState<Date | undefined>(
    INITIAL_CALENDAR_DATE
  )

  const appearanceLabels = React.useMemo(
    () => ({
      light: tAppearance("light"),
      dark: tAppearance("dark"),
      system: tAppearance("system"),
      ariaLabel: tAppearance("ariaLabel"),
      tooltipPrefix: tAppearance("label"),
    }),
    [tAppearance]
  )

  const colorLabels = React.useMemo(
    () => ({
      ariaLabel: tColor("ariaLabel"),
      tooltipPrefix: tColor("label"),
      presets: {
        neutral: tColor("presets.neutral"),
        blue: tColor("presets.blue"),
        violet: tColor("presets.violet"),
        emerald: tColor("presets.emerald"),
        amber: tColor("presets.amber"),
        rose: tColor("presets.rose"),
        orange: tColor("presets.orange"),
        cyan: tColor("presets.cyan"),
      } as Record<ColorModeId, string>,
    }),
    [tColor]
  )

  const totalTarget = 85000
  const achievedAmount = Math.round((totalTarget * targetPct) / 100)
  const planCompleted = planDoneCount >= PLAN_TASKS.length

  const handlePromptSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = promptText.trim()
    if (!trimmed) return
    toast.add({
      title: t("showcase.aiToastTitle"),
      description: t("showcase.aiToastDesc", {
        model: MODEL_LABELS[model] ?? model,
        effort,
      }),
      type: "success",
    })
    setPromptText("")
  }

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const email = inviteEmail.trim() || "maya@velvet.sh"
    const roleLabel =
      ROLE_OPTIONS.find((r) => r.value === inviteRole)?.label ?? inviteRole
    toast.add({
      title: t("showcase.teamInviteSent"),
      description: t("showcase.teamInviteToast", { email, role: roleLabel }),
      type: "success",
    })
    setInviteEmail("")
  }

  return (
    <div className="flex w-full flex-col">
      {/* Centered Hero Section */}
      <section className="mx-auto flex w-full max-w-4xl flex-col items-center gap-4 px-4 pt-12 pb-10 text-center sm:px-6 sm:pt-16 sm:pb-14 lg:pt-20">
        {/* Recent Addition Quick-Jump Pill */}
        <Link
          href="/docs/components#ai"
          className="group inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/75 px-3 py-1 text-xs font-medium text-foreground shadow-2xs backdrop-blur-md transition-colors hover:border-border hover:bg-accent/70 focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none"
        >
          <span className="size-1.5 rounded-full bg-primary" />
          <span className="text-muted-foreground">
            {t("announcementBadge")}:
          </span>
          <span>{t("announcementText")}</span>
          <ArrowRightIcon className="size-3.5 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>

        {/* Display Headline */}
        <h1 className="max-w-3xl text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]">
          {t("heroTitle")}
        </h1>

        {/* Concise Subtitle */}
        <p className="max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
          {t("heroSubtitle")}
        </p>

        {/* Dual Primary / Secondary CTAs */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <Button
            nativeButton={false}
            render={<Link href="/docs/installation" />}
          >
            {t("ctaGetStarted")}
          </Button>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/docs/components" />}
          >
            {t("ctaViewComponents")}
          </Button>
        </div>
      </section>

      {/* Interactive Component Showcase Grid + Bottom Progressive Blur */}
      <section
        aria-label="Interactive component showcase"
        className="relative mx-auto w-full max-w-[1380px] px-4 sm:px-6 lg:px-8"
      >
        <div className="relative overflow-hidden pb-10 xl:max-h-[900px]">
          <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
            {/* Column 1: Theme Studio + Tactile Quota Controls + OTP */}
            <div className="flex flex-col gap-4">
              {/* 1A: Live Theme & Radial Appearance Card */}
              <Card
                size="sm"
                className="rounded-3xl bg-card/70 shadow-none backdrop-blur-sm"
              >
                <CardHeader className="gap-1">
                  <CardTitle className="text-sm">
                    {t("showcase.themeTitle")}
                  </CardTitle>
                  <CardDescription className="text-xs">
                    {t("showcase.themeDesc")}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <div className="flex flex-col gap-2">
                    <span className="text-[11px] font-medium text-muted-foreground">
                      {t("showcase.themePaletteLabel")}
                    </span>
                    <ColorModeSwatches
                      showLabels={false}
                      labels={colorLabels}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <span className="text-[11px] font-medium text-muted-foreground">
                      {t("showcase.themeModeLabel")}
                    </span>
                    <ModeSwitcher labels={appearanceLabels} />
                  </div>
                </CardContent>
              </Card>

              {/* 1B: Interactive Quota & Tactile Controls Card */}
              <Card
                size="sm"
                className="rounded-3xl bg-card/70 shadow-none backdrop-blur-sm"
              >
                <CardHeader className="gap-1">
                  <span className="font-mono text-[10.5px] font-medium tracking-wider text-muted-foreground uppercase">
                    {t("showcase.quotaLabel")}
                  </span>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-3xl font-semibold tracking-tight text-foreground tabular-nums">
                      ${totalTarget.toLocaleString("en-US")}
                    </span>
                    <Badge
                      variant="secondary"
                      className="font-mono text-[11px] tabular-nums"
                    >
                      ${achievedAmount.toLocaleString("en-US")}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <div className="flex flex-col gap-2.5">
                    <Progress
                      value={targetPct}
                      aria-label={t("showcase.quotaLabel")}
                    />
                    <Slider
                      aria-label={t("showcase.quotaLabel")}
                      min={10}
                      max={100}
                      step={1}
                      value={[targetPct]}
                      formatValue={(v) => `${v}%`}
                      onValueChange={(next) => {
                        const val = Array.isArray(next) ? next[0] : next
                        if (typeof val === "number") setTargetPct(val)
                      }}
                    />
                    <div className="flex items-center justify-between text-xs text-muted-foreground tabular-nums">
                      <span>
                        {t("showcase.quotaAchieved", { percent: targetPct })}
                      </span>
                      <span>{t("showcase.quotaHint")}</span>
                    </div>
                  </div>

                  <ItemGroup className="gap-2">
                    <Item variant="muted" size="xs">
                      <ItemContent>
                        <ItemTitle className="text-xs font-medium">
                          {t("showcase.toggleSprings")}
                        </ItemTitle>
                        <ItemDescription className="text-[11.5px]">
                          {t("showcase.toggleSpringsDesc")}
                        </ItemDescription>
                      </ItemContent>
                      <ItemActions>
                        <Switch
                          size="sm"
                          checked={springsOn}
                          onCheckedChange={setSpringsOn}
                          aria-label={t("showcase.toggleSprings")}
                        />
                      </ItemActions>
                    </Item>
                    <Item variant="muted" size="xs">
                      <ItemContent>
                        <ItemTitle className="text-xs font-medium">
                          {t("showcase.toggleSheen")}
                        </ItemTitle>
                        <ItemDescription className="text-[11.5px]">
                          {t("showcase.toggleSheenDesc")}
                        </ItemDescription>
                      </ItemContent>
                      <ItemActions>
                        <Switch
                          size="sm"
                          checked={sheenOn}
                          onCheckedChange={setSheenOn}
                          aria-label={t("showcase.toggleSheen")}
                        />
                      </ItemActions>
                    </Item>
                  </ItemGroup>

                  <ToggleGroup
                    variant="outline"
                    size="sm"
                    spacing={0}
                    value={[presetMode]}
                    onValueChange={(values) => {
                      if (values.length > 0) {
                        setPresetMode(values[values.length - 1])
                      }
                    }}
                    className="w-full"
                    aria-label="Spring preset"
                  >
                    <ToggleGroupItem value="gentle" className="flex-1 text-xs">
                      Gentle
                    </ToggleGroupItem>
                    <ToggleGroupItem value="velvet" className="flex-1 text-xs">
                      Velvet
                    </ToggleGroupItem>
                    <ToggleGroupItem value="snappy" className="flex-1 text-xs">
                      Snappy
                    </ToggleGroupItem>
                  </ToggleGroup>
                </CardContent>
              </Card>

              {/* 1C: Lower-row OTP Card (partially dissolves into ProgressiveBlur) */}
              <Card
                size="sm"
                className="rounded-3xl bg-card/70 shadow-none backdrop-blur-sm"
              >
                <CardHeader className="gap-1">
                  <CardTitle className="text-sm">
                    {t("showcase.otpTitle")}
                  </CardTitle>
                  <CardDescription className="text-xs">
                    {t("showcase.otpDesc")}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center gap-3 pb-2">
                  <InputOTP maxLength={6} value={otp} onChange={setOtp}>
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
                  <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                    {otp.length}/6 digits
                  </span>
                </CardContent>
              </Card>

              {/* 1D: Bottom preview strip so Column 1 melts evenly into ProgressiveBlur */}
              <Card
                size="sm"
                className="rounded-3xl bg-card/70 shadow-none backdrop-blur-sm"
              >
                <CardContent className="flex flex-col gap-2.5 pt-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-foreground">
                      Velvet Motion Core
                    </span>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      120 Hz
                    </span>
                  </div>
                  <Progress value={84} aria-label="Frame budget" />
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>Zero layout shift</span>
                    <span className="font-mono">prefers-reduced-motion</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Column 2: AI Elements Composer + Agent Plan + File Tree */}
            <div className="flex flex-col gap-4">
              {/* 2A: AI Elements Interactive Composer Card */}
              <Card
                size="sm"
                className="rounded-3xl bg-card/70 shadow-none backdrop-blur-sm"
              >
                <CardHeader className="gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="flex items-center gap-1.5 text-sm">
                      <SparklesIcon className="size-3.5 text-primary" />
                      {t("showcase.aiTitle")}
                    </CardTitle>
                    <Badge
                      variant="secondary"
                      disableMotion
                      className="font-mono text-[10px]"
                    >
                      v0.2
                    </Badge>
                  </div>
                  <CardDescription className="text-xs">
                    {t("showcase.aiDesc")}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-3.5">
                  <Reasoning defaultOpen={false} duration={2}>
                    <ReasoningTrigger />
                    <ReasoningContent>
                      Calibrating spring collapse physics against
                      ResizeObserver measurements so expanding panels stay crisp
                      without clipping or layout jump.
                    </ReasoningContent>
                  </Reasoning>

                  <PromptSuggestions variant="pill">
                    {AI_SUGGESTIONS.map((suggestion) => (
                      <PromptSuggestion
                        key={suggestion}
                        onClick={() => setPromptText(suggestion)}
                      >
                        {suggestion}
                      </PromptSuggestion>
                    ))}
                  </PromptSuggestions>

                  <PromptInput onSubmit={handlePromptSubmit}>
                    <PromptInputTextarea
                      value={promptText}
                      onChange={(e) => setPromptText(e.target.value)}
                      placeholder={t("showcase.aiPlaceholder")}
                      className="min-h-14"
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
                          <ModelSelectorTrigger />
                          <ModelSelectorContent searchable>
                            <ModelSelectorGroup label="Flagship">
                              <ModelSelectorItem
                                value="gemini-4-pro"
                                name="Gemini 4 Pro"
                                description="Deep reasoning & large codebase synthesis"
                                badge="1M"
                                icon={<SparklesIcon />}
                                keywords="google gemini reasoning"
                              />
                              <ModelSelectorItem
                                value="claude-sonnet-4"
                                name="Claude Sonnet 4"
                                description="Balanced agentic coding & tool execution"
                                badge="Agent"
                                icon={<CpuIcon />}
                                keywords="anthropic claude coding"
                              />
                              <ModelSelectorItem
                                value="gpt-6.3-astra"
                                name="GPT-6.3 Astra"
                                description="Adaptive reasoning with effort control"
                                badge="New"
                                icon={<SparklesIcon />}
                                keywords="openai astra"
                              />
                            </ModelSelectorGroup>
                            <ModelSelectorGroup label="Fast">
                              <ModelSelectorItem
                                value="o4-mini"
                                name="o4-mini"
                                description="Compact model for rapid verification"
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
                </CardContent>
              </Card>

              {/* 2B: Interactive Agent Plan Card */}
              <Plan
                defaultOpen
                isStreaming={!planCompleted}
                completed={planCompleted}
                className="rounded-3xl bg-card/70 shadow-none backdrop-blur-sm"
              >
                <PlanHeader>
                  <PlanTitle>{t("showcase.planTitle")}</PlanTitle>
                  <PlanDescription>
                    {t("showcase.planDone", {
                      done: Math.min(planDoneCount, PLAN_TASKS.length),
                      total: PLAN_TASKS.length,
                    })}
                  </PlanDescription>
                </PlanHeader>
                <PlanContent className="gap-1">
                  {PLAN_TASKS.map((task, idx) => {
                    const status: TaskStatus =
                      idx < planDoneCount
                        ? "completed"
                        : idx === planDoneCount
                          ? "in-progress"
                          : "pending"
                    return (
                      <Task
                        key={task.title}
                        status={status}
                        defaultOpen={status === "in-progress"}
                      >
                        <TaskTrigger>{task.title}</TaskTrigger>
                        <TaskContent>
                          <TaskItem status={status}>
                            <span>{task.label}</span>
                            <TaskFile>{task.file}</TaskFile>
                          </TaskItem>
                        </TaskContent>
                      </Task>
                    )
                  })}
                </PlanContent>
                <PlanFooter>
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() => setPlanDoneCount(0)}
                  >
                    <RotateCcwIcon data-icon="inline-start" />
                    {t("showcase.planReset")}
                  </Button>
                  <Button
                    size="xs"
                    disabled={planCompleted}
                    onClick={() =>
                      setPlanDoneCount((c) =>
                        Math.min(PLAN_TASKS.length, c + 1)
                      )
                    }
                  >
                    {planCompleted ? (
                      <>
                        <CheckIcon data-icon="inline-start" />
                        {t("showcase.planCompleted")}
                      </>
                    ) : (
                      <>
                        <PlayIcon data-icon="inline-start" />
                        {t("showcase.planAdvance")}
                      </>
                    )}
                  </Button>
                </PlanFooter>
              </Plan>

              {/* 2C: Lower-row File Tree Card (extends into ProgressiveBlur) */}
              <Card
                size="sm"
                className="rounded-3xl bg-card/70 shadow-none backdrop-blur-sm"
              >
                <CardHeader className="gap-1 pb-1">
                  <CardTitle className="text-sm">
                    {t("showcase.filesTitle")}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <FileTree
                    defaultExpanded={["src", "src/components/ui"]}
                    selectedPath={selectedFile}
                    onSelect={setSelectedFile}
                  >
                    <FileTreeFolder path="src" name="src" meta="3 files">
                      <FileTreeFile
                        path="src/lib/motion.tsx"
                        name="motion.tsx"
                        icon={<FileCode2Icon className="text-sky-500" />}
                        status="modified"
                        additions={148}
                        deletions={12}
                      />
                      <FileTreeFolder
                        path="src/components/ui"
                        name="components/ui"
                      >
                        <FileTreeFile
                          path="src/components/ui/progressive-blur.tsx"
                          name="progressive-blur.tsx"
                          icon={<FileCode2Icon className="text-sky-500" />}
                          status="added"
                          additions={132}
                        />
                        <FileTreeFile
                          path="src/components/ui/model-selector.tsx"
                          name="model-selector.tsx"
                          icon={<FileCode2Icon className="text-sky-500" />}
                          status="added"
                          additions={312}
                        />
                        <FileTreeFile
                          path="src/components/ui/tool-call.tsx"
                          name="tool-call.tsx"
                          icon={<FileCode2Icon className="text-sky-500" />}
                          status="modified"
                          additions={182}
                          deletions={17}
                        />
                        <FileTreeFile
                          path="src/components/ui/registry.json"
                          name="registry.json"
                          icon={<FileJsonIcon className="text-amber-500" />}
                          status="modified"
                          additions={42}
                          deletions={4}
                        />
                      </FileTreeFolder>
                    </FileTreeFolder>
                  </FileTree>
                </CardContent>
              </Card>
            </div>

            {/* Column 3: Live Chart + Team Access + Release Calendar */}
            <div className="flex flex-col gap-4 md:col-span-2 md:grid md:grid-cols-2 xl:col-span-1 xl:flex">
              {/* 3A: Interactive Chart Card */}
              <Card
                size="sm"
                className="rounded-3xl bg-card/70 shadow-none backdrop-blur-sm"
              >
                <CardHeader className="gap-1">
                  <CardTitle className="text-sm">
                    {t("showcase.chartTitle")}
                  </CardTitle>
                  <CardDescription className="text-xs">
                    {t("showcase.chartDesc")}
                  </CardDescription>
                  <CardAction>
                    <Tabs
                      value={chartRange}
                      onValueChange={(v) =>
                        setChartRange(v === "30d" ? "30d" : "7d")
                      }
                    >
                      <TabsList className="h-7 p-0.5">
                        <TabsTrigger
                          value="7d"
                          className="px-2 py-0 font-mono text-[11px]"
                        >
                          7d
                        </TabsTrigger>
                        <TabsTrigger
                          value="30d"
                          className="px-2 py-0 font-mono text-[11px]"
                        >
                          30d
                        </TabsTrigger>
                      </TabsList>
                    </Tabs>
                  </CardAction>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                      {chartRange === "7d" ? "3,756" : "11,420"}
                    </span>
                    <Badge
                      variant="secondary"
                      className="font-mono text-[11px] tabular-nums"
                    >
                      <ArrowUpRightIcon className="size-3" />
                      {chartRange === "7d" ? "+18.6%" : "+24.3%"}
                    </Badge>
                  </div>

                  {chartReady ? (
                    <ChartContainer
                      config={CHART_CONFIG}
                      className="h-36 w-full"
                    >
                      <AreaChart
                        data={chartRange === "7d" ? WEEKLY_DATA : MONTHLY_DATA}
                        margin={{ left: 4, right: 4, top: 6, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient
                            id={`landing-sessions-${gradientId}`}
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="var(--color-sessions)"
                              stopOpacity={0.34}
                            />
                            <stop
                              offset="95%"
                              stopColor="var(--color-sessions)"
                              stopOpacity={0.01}
                            />
                          </linearGradient>
                        </defs>
                        <CartesianGrid vertical={false} strokeDasharray="3 3" />
                        <XAxis
                          dataKey="label"
                          tickLine={false}
                          axisLine={false}
                          tickMargin={8}
                        />
                        <ChartTooltip
                          content={<ChartTooltipContent indicator="dot" />}
                        />
                        <Area
                          type="monotone"
                          dataKey="returning"
                          stroke="var(--color-returning)"
                          strokeWidth={1.5}
                          strokeDasharray="4 4"
                          fill="transparent"
                          animationDuration={420}
                        />
                        <Area
                          type="monotone"
                          dataKey="sessions"
                          stroke="var(--color-sessions)"
                          strokeWidth={2.25}
                          fill={`url(#landing-sessions-${gradientId})`}
                          animationDuration={420}
                        />
                      </AreaChart>
                    </ChartContainer>
                  ) : (
                    <Skeleton className="h-36 w-full rounded-2xl" />
                  )}
                </CardContent>
              </Card>

              {/* 3B: Workspace Team & Role Invite Card */}
              <Card
                size="sm"
                className="rounded-3xl bg-card/70 shadow-none backdrop-blur-sm"
              >
                <CardHeader className="gap-1">
                  <CardTitle className="text-sm">
                    {t("showcase.teamTitle")}
                  </CardTitle>
                  <CardDescription className="text-xs">
                    {t("showcase.teamDesc")}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-3.5">
                  <div className="flex flex-col gap-2.5">
                    {TEAM_MEMBERS.map((member) => (
                      <div
                        key={member.email}
                        className="flex items-center justify-between gap-2.5"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <Avatar size="sm" disableMotion>
                            <AvatarFallback className="text-[10px]">
                              {member.initials}
                            </AvatarFallback>
                            {member.online ? (
                              <AvatarBadge className="bg-emerald-500" />
                            ) : null}
                          </Avatar>
                          <div className="flex min-w-0 flex-col">
                            <span className="truncate text-xs font-medium text-foreground">
                              {member.name}
                            </span>
                            <span className="truncate text-[11px] text-muted-foreground">
                              {member.email}
                            </span>
                          </div>
                        </div>
                        <Badge
                          variant="outline"
                          disableMotion
                          className="h-5 px-2 text-[10.5px] text-muted-foreground"
                        >
                          {member.role}
                        </Badge>
                      </div>
                    ))}
                  </div>

                  <form
                    onSubmit={handleInviteSubmit}
                    className="flex flex-col gap-2 pt-1"
                  >
                    <div className="flex items-center gap-2">
                      <Input
                        type="email"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        placeholder={t("showcase.teamInvitePlaceholder")}
                        className="h-8 flex-1 text-xs md:text-xs"
                      />
                      <Select
                        items={ROLE_OPTIONS}
                        value={inviteRole}
                        onValueChange={(v) => {
                          if (v) setInviteRole(v)
                        }}
                      >
                        <SelectTrigger size="sm" className="w-26 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {ROLE_OPTIONS.map((role) => (
                              <SelectItem
                                key={role.value}
                                value={role.value}
                                className="text-xs"
                              >
                                <span
                                  aria-hidden="true"
                                  className={`size-2 shrink-0 rounded-full ${role.dot}`}
                                />
                                <span>{role.label}</span>
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button type="submit" size="sm" className="w-full">
                      <SendIcon data-icon="inline-start" className="size-3.5" />
                      {t("showcase.teamInviteBtn")}
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* 3C: Lower-row Calendar Card (extends into ProgressiveBlur) */}
              <Card
                size="sm"
                className="rounded-3xl bg-card/70 shadow-none backdrop-blur-sm md:col-span-2 xl:col-span-1"
              >
                <CardHeader className="gap-1 pb-0">
                  <CardTitle className="text-sm">
                    {t("showcase.calendarTitle")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex justify-center pt-2">
                  <Calendar
                    mode="single"
                    defaultMonth={INITIAL_CALENDAR_DATE}
                    today={INITIAL_CALENDAR_DATE}
                    selected={calendarDate}
                    onSelect={setCalendarDate}
                  />
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Velvet Progressive Blur bottom fade-out */}
          <ProgressiveBlur
            direction="bottom"
            blur={20}
            layers={6}
            tint
            className="z-20 h-48 sm:h-60"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-16 bg-gradient-to-t from-background via-background/80 to-transparent"
          />
        </div>
      </section>

      {/* Clean Minimal Footer */}
      <footer className="mx-auto flex w-full max-w-[1380px] flex-col items-center justify-center px-4 py-8 text-center text-xs text-muted-foreground sm:px-6">
        <p className="leading-relaxed">
          {t("footerBuilt")} {t("footerSource")}{" "}
          <a
            href="https://github.com/lliooly/velvet-ui"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary"
          >
            GitHub
          </a>
          .
        </p>
      </footer>
    </div>
  )
}
