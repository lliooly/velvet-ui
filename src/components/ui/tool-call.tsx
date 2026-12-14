"use client"

import * as React from "react"
import {
  BanIcon,
  CheckCircle2Icon,
  CheckIcon,
  ChevronDownIcon,
  ClockIcon,
  CopyIcon,
  ShieldAlertIcon,
  WrenchIcon,
  XCircleIcon,
} from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import {
  useLiquidInteraction,
  useVelvetAutoCollapse,
  useVelvetMotion,
  useVelvetSpring,
  useVelvetTransition,
  velvetDuration,
  velvetEase,
  VelvetSpringCollapse,
} from "@/lib/motion"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleTrigger } from "@/components/ui/collapsible"
import { TextShimmer } from "@/components/ui/shimmer"
import { Spinner } from "@/components/ui/spinner"

export type ToolCallStatus =
  | "pending"
  | "running"
  | "awaiting-approval"
  | "success"
  | "error"
  | "denied"

export type ToolCallVariant = "minimal" | "card"

interface ToolCallContextValue {
  name: string
  status: ToolCallStatus
  variant: ToolCallVariant
  durationMs?: number
  open: boolean
  disableMotion: boolean
}

const ToolCallContext = React.createContext<ToolCallContextValue>({
  name: "",
  status: "pending",
  variant: "minimal",
  durationMs: undefined,
  open: false,
  disableMotion: false,
})

export function useToolCall() {
  return React.useContext(ToolCallContext)
}

function formatDurationMs(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)}ms`
  return `${(ms / 1000).toFixed(ms >= 10000 ? 0 : 1)}s`
}

const STATUS_LABELS: Record<ToolCallStatus, string> = {
  pending: "Pending",
  running: "Running",
  "awaiting-approval": "Approval needed",
  success: "Completed",
  error: "Error",
  denied: "Denied",
}

function ToolStatusGlyph({
  status,
  disableMotion,
}: {
  status: ToolCallStatus
  disableMotion: boolean
}) {
  const { disabled: globalDisabled } = useVelvetMotion()
  const snappy = useVelvetSpring("snappy")
  const fadeTransition = useVelvetTransition({
    duration: velvetDuration.instant,
    ease: velvetEase,
  })
  const isStatic = disableMotion || globalDisabled

  const glyph = (() => {
    switch (status) {
      case "running":
        return (
          <Spinner
            disableMotion={disableMotion}
            className="size-3.5 text-primary"
          />
        )
      case "success":
        return (
          <CheckCircle2Icon className="size-3.5 text-emerald-600 dark:text-emerald-400" />
        )
      case "error":
        return <XCircleIcon className="size-3.5 text-destructive" />
      case "awaiting-approval":
        return (
          <ShieldAlertIcon className="size-3.5 text-amber-600 dark:text-amber-400" />
        )
      case "denied":
        return <BanIcon className="size-3.5 text-muted-foreground" />
      case "pending":
      default:
        return <ClockIcon className="size-3.5 text-muted-foreground" />
    }
  })()

  if (isStatic) {
    return (
      <span className="inline-flex size-4 shrink-0 items-center justify-center">
        {glyph}
      </span>
    )
  }

  return (
    <span className="inline-flex size-4 shrink-0 items-center justify-center">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={status}
          initial={{ opacity: 0, scale: 0.55 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.55 }}
          transition={{
            scale: snappy,
            opacity: fadeTransition,
          }}
          className="inline-flex items-center justify-center"
        >
          {glyph}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

export interface ToolCallProps extends React.ComponentProps<"div"> {
  /** Tool identifier or action label shown in the header (e.g. "Analyzed", "Edited", "Ran") */
  name: string
  /** Current execution status */
  status?: ToolCallStatus
  /** Visual surface: "minimal" (modern borderless Agent row) or "card" (boxed container) */
  variant?: ToolCallVariant
  /** Optional execution duration in milliseconds */
  durationMs?: number
  /** Controlled expanded state for input/output details */
  open?: boolean
  /** Initial expanded state */
  defaultOpen?: boolean
  /** Callback when expanded state changes */
  onOpenChange?: (open: boolean) => void
  /** Automatically opens when status enters running and collapses once status reaches success */
  autoCollapse?: boolean
  /** Delay in ms before auto-collapsing after completion */
  autoCollapseDelay?: number
  /** Disables Velvet spring animations */
  disableMotion?: boolean
}

function ToolCall({
  name,
  status = "pending",
  variant = "minimal",
  durationMs,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  autoCollapse = true,
  autoCollapseDelay = 700,
  disableMotion = false,
  className,
  children,
  ...props
}: ToolCallProps) {
  const { open: resolvedOpen, setOpen: handleOpenChange } =
    useVelvetAutoCollapse({
      enabled: autoCollapse,
      active: status === "running",
      completed: status === "success",
      delay: autoCollapseDelay,
      open: controlledOpen,
      defaultOpen,
      onOpenChange,
    })

  const ctx = React.useMemo<ToolCallContextValue>(
    () => ({
      name,
      status,
      variant,
      durationMs,
      open: resolvedOpen,
      disableMotion,
    }),
    [name, status, variant, durationMs, resolvedOpen, disableMotion]
  )

  return (
    <ToolCallContext.Provider value={ctx}>
      <div
        data-slot="tool-call"
        data-variant={variant}
        data-status={status}
        data-open={resolvedOpen ? "true" : "false"}
        className={cn(
          "w-full min-w-0 text-sm transition-colors",
          variant === "card" &&
            "overflow-hidden rounded-2xl border border-border/80 bg-card/75 backdrop-blur-md dark:border-border/85 dark:bg-card/65",
          variant === "card" && status === "error" && "border-destructive/35",
          variant === "card" &&
            status === "awaiting-approval" &&
            "border-amber-500/40 dark:border-amber-400/35",
          className
        )}
        {...props}
      >
        <Collapsible
          open={resolvedOpen}
          onOpenChange={handleOpenChange}
          disableMotion={disableMotion}
        >
          {children}
        </Collapsible>
      </div>
    </ToolCallContext.Provider>
  )
}

export interface ToolCallHeaderProps
  extends React.ComponentProps<typeof CollapsibleTrigger> {
  /** Custom tool icon (defaults to WrenchIcon) */
  icon?: React.ReactNode
  /** Optional concise target/argument summary displayed next to the tool name */
  summary?: React.ReactNode
  /** Optional trailing metadata (e.g. diff stats "+221 -0" or line range "#L230-310") */
  meta?: React.ReactNode
  /** Custom status label override */
  statusLabel?: React.ReactNode
  /** Hide the status badge pill (defaults to hidden in minimal variant unless error/approval) */
  hideStatusBadge?: boolean
  /** Hide the leading status glyph for ultra-clean single-icon rows */
  hideStatusGlyph?: boolean
}

function ToolCallHeader({
  icon,
  summary,
  meta,
  statusLabel,
  hideStatusBadge,
  hideStatusGlyph = false,
  className,
  children,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  ...props
}: ToolCallHeaderProps) {
  const { name, status, variant, durationMs, open, disableMotion } = useToolCall()
  const resolvedStatusLabel = statusLabel ?? STATUS_LABELS[status]
  const isMinimal = variant === "minimal"
  const shouldHideBadge =
    hideStatusBadge ??
    (isMinimal && status !== "error" && status !== "awaiting-approval" && status !== "denied")

  const liquid = useLiquidInteraction({
    disabled: disableMotion,
    pressScale: isMinimal ? 1.012 : 1.01,
    maxDrag: isMinimal ? 4 : 3.5,
    dragFactor: 0.11,
    sheenSize: isMinimal ? 160 : 180,
    sheenOpacity: 0.16,
  })

  const motionRender = React.useMemo(() => {
    if (props.render) return props.render
    if (liquid.isStatic) return undefined
    return <motion.button style={liquid.motionStyle} />
  }, [props.render, liquid.isStatic, liquid.motionStyle])

  return (
    <CollapsibleTrigger
      data-slot="tool-call-header"
      render={motionRender}
      onPointerEnter={(e) => {
        liquid.handlers.onPointerEnter(e)
        onPointerEnter?.(e)
      }}
      onPointerMove={(e) => {
        liquid.handlers.onPointerMove(e)
        onPointerMove?.(e)
      }}
      onPointerLeave={(e) => {
        liquid.handlers.onPointerLeave()
        onPointerLeave?.(e)
      }}
      onPointerDown={(e) => {
        liquid.handlers.onPointerDown(e)
        onPointerDown?.(e)
      }}
      className={cn(
        "group/tool-header relative flex w-full cursor-pointer items-center justify-between gap-2 overflow-hidden text-left transition-colors select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
        isMinimal
          ? "rounded-xl px-2 py-1.5 text-muted-foreground hover:bg-muted/55 hover:text-foreground dark:hover:bg-muted/40"
          : "px-3.5 py-2.5 hover:bg-muted/45 focus-visible:ring-inset",
        className
      )}
      {...props}
    >
      {liquid.isActive && !props.render ? (
        <motion.span
          aria-hidden="true"
          style={liquid.sheenStyle}
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
        />
      ) : null}

      <div className="relative z-10 flex min-w-0 flex-1 items-center gap-2">
        {!hideStatusGlyph && (!isMinimal || status !== "success") ? (
          <ToolStatusGlyph status={status} disableMotion={disableMotion} />
        ) : null}

        {icon !== null ? (
          <span className="inline-flex shrink-0 items-center text-muted-foreground [&>svg]:size-3.5">
            {icon ?? <WrenchIcon />}
          </span>
        ) : null}

        {children ?? (
          <div className="flex min-w-0 items-baseline gap-1.5">
            <span
              className={cn(
                "shrink-0 text-xs",
                isMinimal
                  ? "font-medium text-muted-foreground"
                  : "truncate font-mono font-medium text-foreground"
              )}
            >
              {status === "running" ? (
                <TextShimmer
                  disableMotion={disableMotion}
                  className={cn(
                    "text-xs font-medium",
                    !isMinimal && "font-mono"
                  )}
                >
                  {name}
                </TextShimmer>
              ) : (
                name
              )}
            </span>
            {summary ? (
              <span
                className={cn(
                  "truncate text-xs",
                  isMinimal
                    ? "font-mono text-foreground/90"
                    : "text-muted-foreground"
                )}
              >
                {status === "running" && isMinimal ? (
                  <TextShimmer
                    disableMotion={disableMotion}
                    className="font-mono text-xs"
                  >
                    {summary}
                  </TextShimmer>
                ) : (
                  summary
                )}
              </span>
            ) : null}
            {meta ? (
              <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                {meta}
              </span>
            ) : null}
          </div>
        )}
      </div>

      <div className="relative z-10 flex shrink-0 items-center gap-2">
        {durationMs !== undefined ? (
          <span className="font-mono text-[11px] text-muted-foreground/75 tabular-nums">
            {formatDurationMs(durationMs)}
          </span>
        ) : null}

        {!shouldHideBadge ? (
          <Badge
            variant={
              status === "error"
                ? "destructive"
                : status === "awaiting-approval"
                  ? "secondary"
                  : "outline"
            }
            disableMotion
            className={cn(
              "h-5 px-2 text-[10.5px]",
              status === "success" &&
                "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
              status === "awaiting-approval" &&
                "border-amber-500/35 bg-amber-500/12 text-amber-700 dark:text-amber-300"
            )}
          >
            {resolvedStatusLabel}
          </Badge>
        ) : null}

        <ChevronDownIcon
          className={cn(
            "size-3.5 text-muted-foreground transition-[transform,opacity] duration-200",
            isMinimal && "opacity-0 group-hover/tool-header:opacity-75",
            open && "rotate-180 opacity-75"
          )}
        />
      </div>
    </CollapsibleTrigger>
  )
}

function ToolCallContent({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const { open, variant, disableMotion } = useToolCall()
  const isMinimal = variant === "minimal"

  return (
    <VelvetSpringCollapse open={open} spring="bouncy" disableMotion={disableMotion}>
      <div className={isMinimal ? "pt-1.5 pb-1" : undefined}>
        <div
          data-slot="tool-call-content"
          className={cn(
            "flex flex-col gap-2.5 text-xs",
            isMinimal
              ? "ml-3 border-l-2 border-border/75 py-1 pr-1 pl-3.5"
              : "border-t border-border/65 bg-background/40 px-3.5 py-3",
            className
          )}
          {...props}
        >
          {children}
        </div>
      </div>
    </VelvetSpringCollapse>
  )
}

function formatPayload(data: unknown): string {
  if (typeof data === "string") return data
  try {
    return JSON.stringify(data, null, 2)
  } catch {
    return String(data)
  }
}

export interface ToolCallPayloadProps extends React.ComponentProps<"div"> {
  /** Section heading (defaults to "Parameters" for Input, "Output" for Output) */
  label?: React.ReactNode
  /** Structured payload auto-formatted as JSON when provided */
  data?: unknown
  /** Highlights the payload block with destructive styling */
  isError?: boolean
  /** Shows a compact copy button for the formatted payload */
  copyable?: boolean
}

function ToolCallPayload({
  dataSlot,
  label,
  data,
  isError = false,
  copyable = true,
  className,
  children,
  ...props
}: ToolCallPayloadProps & { dataSlot: "tool-call-input" | "tool-call-output" }) {
  const [copied, setCopied] = React.useState(false)
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const serialized = React.useMemo(
    () => (data !== undefined ? formatPayload(data) : undefined),
    [data]
  )

  const handleCopy = React.useCallback(async () => {
    if (!serialized) return
    try {
      await navigator.clipboard.writeText(serialized)
      setCopied(true)
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => setCopied(false), 1600)
    } catch {
      // Clipboard API unavailable
    }
  }, [serialized])

  return (
    <div
      data-slot={dataSlot}
      data-error={isError ? "true" : "false"}
      className={cn("flex min-w-0 flex-col gap-1.5", className)}
      {...props}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
          {label}
        </span>
        {copyable && serialized ? (
          <button
            type="button"
            onClick={handleCopy}
            aria-label={copied ? "Copied" : "Copy payload"}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            {copied ? (
              <CheckIcon className="size-3" />
            ) : (
              <CopyIcon className="size-3" />
            )}
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
        ) : null}
      </div>

      {children ?? (
        <pre
          className={cn(
            "m-0 max-h-60 overflow-auto rounded-xl border border-border/65 bg-muted/45 p-2.5 font-mono text-[12px] leading-relaxed text-foreground/90",
            isError &&
              "border-destructive/35 bg-destructive/8 text-destructive"
          )}
        >
          <code>{serialized}</code>
        </pre>
      )}
    </div>
  )
}

function ToolCallInput({
  label = "Parameters",
  ...props
}: ToolCallPayloadProps) {
  return (
    <ToolCallPayload dataSlot="tool-call-input" label={label} {...props} />
  )
}

function ToolCallOutput({
  label = "Result",
  isError,
  ...props
}: ToolCallPayloadProps) {
  const { status } = useToolCall()
  return (
    <ToolCallPayload
      dataSlot="tool-call-output"
      label={label}
      isError={isError ?? status === "error"}
      {...props}
    />
  )
}

export interface ToolCallApprovalProps extends React.ComponentProps<"div"> {
  /** Short explanation of the action awaiting user confirmation */
  description?: React.ReactNode
  /** Called when the user approves this tool invocation */
  onApprove?: () => void
  /** Optional callback for "Always allow" */
  onApproveAlways?: () => void
  /** Called when the user denies this tool invocation */
  onDeny?: () => void
  approveLabel?: string
  approveAlwaysLabel?: string
  denyLabel?: string
  /** Disables action buttons (e.g. while submitting decision) */
  disabled?: boolean
}

function ToolCallApproval({
  description,
  onApprove,
  onApproveAlways,
  onDeny,
  approveLabel = "Allow",
  approveAlwaysLabel = "Always allow",
  denyLabel = "Deny",
  disabled = false,
  className,
  children,
  ...props
}: ToolCallApprovalProps) {
  const { variant, disableMotion } = useToolCall()
  const isMinimal = variant === "minimal"

  return (
    <div
      data-slot="tool-call-approval"
      className={cn(
        "flex flex-wrap items-center justify-between gap-2.5 text-xs",
        isMinimal
          ? "mt-1.5 ml-3 rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] px-3 py-2 dark:bg-amber-400/[0.06]"
          : "border-t border-amber-500/25 bg-amber-500/[0.06] px-3.5 py-2.5 dark:bg-amber-400/[0.06]",
        className
      )}
      {...props}
    >
      <div className="min-w-0 flex-1 text-foreground/90">
        {children ?? description ?? "This tool requires your confirmation before running."}
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {onDeny ? (
          <Button
            type="button"
            variant="outline"
            size="xs"
            disabled={disabled}
            disableMotion={disableMotion}
            onClick={onDeny}
          >
            {denyLabel}
          </Button>
        ) : null}
        {onApproveAlways ? (
          <Button
            type="button"
            variant="secondary"
            size="xs"
            disabled={disabled}
            disableMotion={disableMotion}
            onClick={onApproveAlways}
          >
            {approveAlwaysLabel}
          </Button>
        ) : null}
        {onApprove ? (
          <Button
            type="button"
            variant="default"
            size="xs"
            disabled={disabled}
            disableMotion={disableMotion}
            onClick={onApprove}
          >
            {approveLabel}
          </Button>
        ) : null}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  ToolChain (Multi-step Tool Execution Timeline)                            */
/* -------------------------------------------------------------------------- */

interface ToolChainContextValue {
  open: boolean
  disableMotion: boolean
}

const ToolChainContext = React.createContext<ToolChainContextValue>({
  open: true,
  disableMotion: false,
})

export interface ToolChainProps extends React.ComponentProps<"div"> {
  /** Controlled expanded state for the chain */
  open?: boolean
  /** Initial expanded state (defaults to true) */
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Optional running indicator — when provided, auto-opens while running and collapses once finished */
  isRunning?: boolean
  /** Automatically collapses the chain when isRunning transitions from true to false */
  autoCollapse?: boolean
  /** Delay in ms before auto-collapsing after the chain finishes */
  autoCollapseDelay?: number
  disableMotion?: boolean
}

function ToolChain({
  open: controlledOpen,
  defaultOpen = true,
  onOpenChange,
  isRunning,
  autoCollapse = true,
  autoCollapseDelay = 850,
  disableMotion = false,
  className,
  children,
  ...props
}: ToolChainProps) {
  const { open: resolvedOpen, setOpen: handleOpenChange } =
    useVelvetAutoCollapse({
      enabled: autoCollapse && isRunning !== undefined,
      active: Boolean(isRunning),
      completed: isRunning === false,
      delay: autoCollapseDelay,
      open: controlledOpen,
      defaultOpen,
      onOpenChange,
    })

  const ctx = React.useMemo<ToolChainContextValue>(
    () => ({ open: resolvedOpen, disableMotion }),
    [resolvedOpen, disableMotion]
  )

  return (
    <ToolChainContext.Provider value={ctx}>
      <div
        data-slot="tool-chain"
        data-open={resolvedOpen ? "true" : "false"}
        className={cn("w-full min-w-0", className)}
        {...props}
      >
        <Collapsible
          open={resolvedOpen}
          onOpenChange={handleOpenChange}
          disableMotion={disableMotion}
        >
          {children}
        </Collapsible>
      </div>
    </ToolChainContext.Provider>
  )
}

export interface ToolChainTriggerProps
  extends React.ComponentProps<typeof CollapsibleTrigger> {
  /** Shows active shimmer when steps are still running */
  isRunning?: boolean
  icon?: React.ReactNode
}

function ToolChainTrigger({
  isRunning = false,
  icon,
  className,
  children,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  ...props
}: ToolChainTriggerProps) {
  const { open, disableMotion } = React.useContext(ToolChainContext)

  const liquid = useLiquidInteraction({
    disabled: disableMotion,
    pressScale: 1.028,
    maxDrag: 5,
    dragFactor: 0.14,
    sheenSize: 110,
    sheenOpacity: 0.18,
  })

  const motionRender = React.useMemo(() => {
    if (props.render) return props.render
    if (liquid.isStatic) return undefined
    return <motion.button style={liquid.motionStyle} />
  }, [props.render, liquid.isStatic, liquid.motionStyle])

  return (
    <CollapsibleTrigger
      data-slot="tool-chain-trigger"
      render={motionRender}
      onPointerEnter={(e) => {
        liquid.handlers.onPointerEnter(e)
        onPointerEnter?.(e)
      }}
      onPointerMove={(e) => {
        liquid.handlers.onPointerMove(e)
        onPointerMove?.(e)
      }}
      onPointerLeave={(e) => {
        liquid.handlers.onPointerLeave()
        onPointerLeave?.(e)
      }}
      onPointerDown={(e) => {
        liquid.handlers.onPointerDown(e)
        onPointerDown?.(e)
      }}
      className={cn(
        "relative inline-flex max-w-full cursor-pointer items-center gap-1.5 overflow-hidden rounded-full px-2 py-1 text-xs font-medium text-muted-foreground transition-colors select-none hover:bg-muted/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 dark:hover:bg-muted/50",
        className
      )}
      {...props}
    >
      {liquid.isActive && !props.render ? (
        <motion.span
          aria-hidden="true"
          style={liquid.sheenStyle}
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
        />
      ) : null}

      <span className="relative z-10 inline-flex min-w-0 items-center gap-1.5">
        {icon ? (
          <span className="inline-flex shrink-0 items-center justify-center [&>svg]:size-3.5">
            {icon}
          </span>
        ) : isRunning ? (
          <Spinner
            disableMotion={disableMotion}
            className="size-3.5 shrink-0 text-primary"
          />
        ) : null}
        <span className="truncate">
          {isRunning ? (
            <TextShimmer
              disableMotion={disableMotion}
              className="text-xs font-medium"
            >
              {children}
            </TextShimmer>
          ) : (
            children
          )}
        </span>
        <ChevronDownIcon
          className={cn(
            "size-3.5 shrink-0 opacity-70 transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </span>
    </CollapsibleTrigger>
  )
}

function ToolChainContent({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const { open, disableMotion } = React.useContext(ToolChainContext)

  return (
    <VelvetSpringCollapse open={open} spring="bouncy" disableMotion={disableMotion}>
      <div className="pt-1">
        <div
          data-slot="tool-chain-content"
          className={cn("flex flex-col gap-0.5 pl-2", className)}
          {...props}
        >
          {children}
        </div>
      </div>
    </VelvetSpringCollapse>
  )
}

export interface ToolChainStepProps
  extends Omit<React.ComponentProps<"div">, "title"> {
  status?: ToolCallStatus
  title?: React.ReactNode
  description?: React.ReactNode
  durationMs?: number
}

function ToolChainStep({
  status = "pending",
  title,
  description,
  durationMs,
  className,
  children,
  ...props
}: ToolChainStepProps) {
  const { disableMotion } = React.useContext(ToolChainContext)

  return (
    <div
      data-slot="tool-chain-step"
      data-status={status}
      className={cn("relative flex flex-col gap-1 text-xs", className)}
      {...props}
    >
      {title ? (
        <div className="flex items-center justify-between gap-2 px-2 py-1">
          <div className="flex min-w-0 items-center gap-2">
            <ToolStatusGlyph status={status} disableMotion={disableMotion} />
            <span className="min-w-0 truncate font-medium text-foreground/90">
              {status === "running" ? (
                <TextShimmer
                  disableMotion={disableMotion}
                  className="text-xs font-medium"
                >
                  {title}
                </TextShimmer>
              ) : (
                title
              )}
            </span>
          </div>
          {durationMs !== undefined ? (
            <span className="shrink-0 font-mono text-[11px] text-muted-foreground/75 tabular-nums">
              {formatDurationMs(durationMs)}
            </span>
          ) : null}
        </div>
      ) : null}

      {description ? (
        <p className="px-2 text-xs leading-relaxed text-muted-foreground">
          {description}
        </p>
      ) : null}

      {children}
    </div>
  )
}

export {
  ToolCall,
  ToolCallApproval,
  ToolCallContent,
  ToolCallHeader,
  ToolCallInput,
  ToolCallOutput,
  ToolChain,
  ToolChainContent,
  ToolChainStep,
  ToolChainTrigger,
}
