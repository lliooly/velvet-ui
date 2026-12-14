"use client"

import * as React from "react"
import {
  CheckCircle2Icon,
  ChevronDownIcon,
  MinusCircleIcon,
  XCircleIcon,
} from "lucide-react"
import { motion } from "motion/react"

import {
  useLiquidInteraction,
  useVelvetAutoCollapse,
  VelvetSpringCollapse,
} from "@/lib/motion"
import { cn } from "@/lib/utils"
import { Collapsible, CollapsibleTrigger } from "@/components/ui/collapsible"
import { TextShimmer } from "@/components/ui/shimmer"
import { Spinner } from "@/components/ui/spinner"

export type TestCaseStatus = "passed" | "failed" | "skipped" | "running"

export interface TestSummary {
  passed: number
  failed: number
  skipped?: number
  durationMs?: number
}

interface TestResultsContextValue {
  summary: TestSummary
  isRunning: boolean
  open: boolean
  disableMotion: boolean
}

const TestResultsContext = React.createContext<TestResultsContextValue>({
  summary: { passed: 0, failed: 0, skipped: 0 },
  isRunning: false,
  open: true,
  disableMotion: false,
})

export function useTestResults() {
  return React.useContext(TestResultsContext)
}

export interface TestResultsProps extends React.ComponentProps<"div"> {
  summary: TestSummary
  isRunning?: boolean
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Automatically opens when running and collapses once all tests pass (stays open on failures) */
  autoCollapse?: boolean
  /** Delay in ms before auto-collapsing after a passing run */
  autoCollapseDelay?: number
  disableMotion?: boolean
}

function TestResults({
  summary,
  isRunning = false,
  open: controlledOpen,
  defaultOpen = true,
  onOpenChange,
  autoCollapse = true,
  autoCollapseDelay = 750,
  disableMotion = false,
  className,
  children,
  ...props
}: TestResultsProps) {
  const { open: resolvedOpen, setOpen: handleOpenChange } =
    useVelvetAutoCollapse({
      enabled: autoCollapse,
      active: isRunning,
      completed: !isRunning && summary.failed === 0,
      delay: autoCollapseDelay,
      open: controlledOpen,
      defaultOpen,
      onOpenChange,
    })

  const ctx = React.useMemo<TestResultsContextValue>(
    () => ({ summary, isRunning, open: resolvedOpen, disableMotion }),
    [summary, isRunning, resolvedOpen, disableMotion]
  )

  return (
    <TestResultsContext.Provider value={ctx}>
      <div
        data-slot="test-results"
        data-running={isRunning ? "true" : "false"}
        data-open={resolvedOpen ? "true" : "false"}
        className={cn("w-full min-w-0 text-xs", className)}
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
    </TestResultsContext.Provider>
  )
}

function TestResultsHeader({
  className,
  children,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  ...props
}: React.ComponentProps<typeof CollapsibleTrigger>) {
  const { summary, isRunning, open, disableMotion } = useTestResults()
  const hasFailures = summary.failed > 0

  const liquid = useLiquidInteraction({
    disabled: disableMotion,
    pressScale: 1.012,
    maxDrag: 3.5,
    dragFactor: 0.11,
    sheenSize: 180,
    sheenOpacity: 0.15,
  })

  const motionRender = React.useMemo(() => {
    if (props.render) return props.render
    if (liquid.isStatic) return undefined
    return <motion.button style={liquid.motionStyle} />
  }, [props.render, liquid.isStatic, liquid.motionStyle])

  return (
    <CollapsibleTrigger
      data-slot="test-results-header"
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
        "relative flex w-full cursor-pointer flex-wrap items-center justify-between gap-2 overflow-hidden rounded-xl px-2 py-1.5 text-left transition-colors select-none hover:bg-muted/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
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

      <div className="relative z-10 flex min-w-0 items-center gap-2">
        {isRunning ? (
          <Spinner
            disableMotion={disableMotion}
            className="size-3.5 text-primary"
          />
        ) : hasFailures ? (
          <XCircleIcon className="size-4 shrink-0 text-destructive" />
        ) : (
          <CheckCircle2Icon className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
        )}
        <span className="font-medium text-foreground">
          {isRunning ? (
            <TextShimmer
              disableMotion={disableMotion}
              className="text-xs font-medium"
            >
              Running test suite...
            </TextShimmer>
          ) : children ? (
            children
          ) : hasFailures ? (
            `${summary.failed} failed, ${summary.passed} passed`
          ) : (
            `All ${summary.passed} tests passed`
          )}
        </span>
      </div>

      <div className="relative z-10 flex items-center gap-2.5 font-mono text-[11px] tabular-nums">
        <span className="text-emerald-600 dark:text-emerald-400">
          {summary.passed} passed
        </span>
        {summary.failed > 0 ? (
          <span className="text-destructive">{summary.failed} failed</span>
        ) : null}
        {summary.skipped ? (
          <span className="text-muted-foreground">
            {summary.skipped} skipped
          </span>
        ) : null}
        {summary.durationMs !== undefined ? (
          <span className="text-muted-foreground/75">
            {summary.durationMs < 1000
              ? `${summary.durationMs}ms`
              : `${(summary.durationMs / 1000).toFixed(2)}s`}
          </span>
        ) : null}
        <ChevronDownIcon
          className={cn(
            "size-3.5 shrink-0 text-muted-foreground transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </div>
    </CollapsibleTrigger>
  )
}

function TestResultsContent({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const { open, disableMotion } = useTestResults()

  return (
    <VelvetSpringCollapse open={open} spring="bouncy" disableMotion={disableMotion}>
      <div className="pt-1.5">
        <div
          data-slot="test-results-content"
          className={cn(
            "ml-[15.5px] flex flex-col gap-1 border-l border-border/75 pl-2.5",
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

export interface TestSuiteProps extends React.ComponentProps<"div"> {
  name: string
  status?: TestCaseStatus
  defaultOpen?: boolean
}

function TestSuite({
  name,
  status = "passed",
  defaultOpen = true,
  className,
  children,
  ...props
}: TestSuiteProps) {
  const { disableMotion } = useTestResults()
  const [open, setOpen] = React.useState(defaultOpen)

  const liquid = useLiquidInteraction({
    disabled: disableMotion,
    pressScale: 1.012,
    maxDrag: 3.5,
    dragFactor: 0.11,
    sheenSize: 150,
    sheenOpacity: 0.15,
  })

  const motionRender = React.useMemo(() => {
    if (liquid.isStatic) return undefined
    return <motion.button style={liquid.motionStyle} />
  }, [liquid.isStatic, liquid.motionStyle])

  return (
    <div
      data-slot="test-suite"
      data-status={status}
      data-open={open ? "true" : "false"}
      className={cn("flex flex-col", className)}
      {...props}
    >
      <Collapsible
        open={open}
        onOpenChange={setOpen}
        disableMotion={disableMotion}
      >
        <CollapsibleTrigger
          render={motionRender}
          onPointerEnter={liquid.handlers.onPointerEnter}
          onPointerMove={liquid.handlers.onPointerMove}
          onPointerLeave={liquid.handlers.onPointerLeave}
          onPointerDown={liquid.handlers.onPointerDown}
          className="relative flex w-full cursor-pointer items-center justify-between gap-2 overflow-hidden rounded-xl px-2 py-1.5 text-left text-xs font-medium text-foreground/90 transition-colors select-none hover:bg-muted/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          {liquid.isActive ? (
            <motion.span
              aria-hidden="true"
              style={liquid.sheenStyle}
              className="pointer-events-none absolute inset-0 rounded-[inherit]"
            />
          ) : null}

          <span className="relative z-10 flex min-w-0 items-center gap-2">
            {status === "failed" ? (
              <XCircleIcon className="size-3.5 shrink-0 text-destructive" />
            ) : status === "running" ? (
              <Spinner
                disableMotion={disableMotion}
                className="size-3.5 shrink-0 text-primary"
              />
            ) : (
              <CheckCircle2Icon className="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            )}
            <span className="truncate font-mono text-xs">{name}</span>
          </span>

          <ChevronDownIcon
            className={cn(
              "relative z-10 size-3.5 shrink-0 text-muted-foreground transition-transform duration-200",
              open && "rotate-180"
            )}
          />
        </CollapsibleTrigger>

        <VelvetSpringCollapse open={open} spring="bouncy" disableMotion={disableMotion}>
          <div className="ml-[14.5px] flex flex-col gap-1 border-l border-border/75 py-1 pl-3.5">
            {children}
          </div>
        </VelvetSpringCollapse>
      </Collapsible>
    </div>
  )
}

export interface TestCaseProps extends React.ComponentProps<"div"> {
  name: string
  status: TestCaseStatus
  durationMs?: number
  errorMessage?: React.ReactNode
}

function TestCase({
  name,
  status,
  durationMs,
  errorMessage,
  className,
  ...props
}: TestCaseProps) {
  const { disableMotion } = useTestResults()

  return (
    <div
      data-slot="test-case"
      data-status={status}
      className={cn("flex flex-col gap-1 py-0.5 text-xs", className)}
      {...props}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {status === "passed" ? (
            <CheckCircle2Icon className="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          ) : status === "failed" ? (
            <XCircleIcon className="size-3.5 shrink-0 text-destructive" />
          ) : status === "running" ? (
            <Spinner
              disableMotion={disableMotion}
              className="size-3.5 shrink-0 text-primary"
            />
          ) : (
            <MinusCircleIcon className="size-3.5 shrink-0 text-muted-foreground/65" />
          )}
          <span
            className={cn(
              "truncate",
              status === "failed"
                ? "font-medium text-destructive"
                : status === "skipped"
                  ? "text-muted-foreground/75"
                  : "text-foreground/90"
            )}
          >
            {status === "running" ? (
              <TextShimmer disableMotion={disableMotion} className="text-xs">
                {name}
              </TextShimmer>
            ) : (
              name
            )}
          </span>
        </div>

        {durationMs !== undefined ? (
          <span className="shrink-0 font-mono text-[11px] text-muted-foreground/75 tabular-nums">
            {durationMs}ms
          </span>
        ) : null}
      </div>

      {errorMessage ? (
        <pre className="m-0 ml-5 overflow-x-auto rounded-xl border border-destructive/30 bg-destructive/8 px-2.5 py-1.5 font-mono text-[11px] leading-relaxed text-destructive">
          {errorMessage}
        </pre>
      ) : null}
    </div>
  )
}

export {
  TestCase,
  TestResults,
  TestResultsContent,
  TestResultsHeader,
  TestSuite,
}
