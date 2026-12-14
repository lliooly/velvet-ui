"use client"

import * as React from "react"
import {
  AlertTriangleIcon,
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
} from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import {
  useLiquidInteraction,
  useVelvetMotion,
  useVelvetSpring,
  VelvetSpringCollapse,
} from "@/lib/motion"
import { cn } from "@/lib/utils"
import { Button, type ButtonProps } from "@/components/ui/button"
import { Collapsible, CollapsibleTrigger } from "@/components/ui/collapsible"

export interface ParsedStackFrame {
  raw: string
  fn?: string
  file?: string
  line?: number
  column?: number
  isInternal: boolean
}

export interface ParsedStackTrace {
  errorType: string
  message: string
  frames: ParsedStackFrame[]
}

export function parseStackTrace(trace: string): ParsedStackTrace {
  const lines = trace
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)

  const header = lines[0] ?? "Error"
  const headerMatch = header.match(/^([A-Za-z_$][\w$]*Error|Exception):\s*(.*)$/)
  const errorType = headerMatch ? headerMatch[1] : "Error"
  const message = headerMatch ? headerMatch[2] : header

  const frames: ParsedStackFrame[] = lines.slice(1).map((raw) => {
    const matchWithFn = raw.match(/^at\s+(.+?)\s+\((.+):(\d+):(\d+)\)$/)
    const matchBare = raw.match(/^at\s+(.+):(\d+):(\d+)$/)

    const fn = matchWithFn?.[1]
    const file = matchWithFn?.[2] ?? matchBare?.[1]
    const line = matchWithFn
      ? Number(matchWithFn[3])
      : matchBare
        ? Number(matchBare[2])
        : undefined
    const column = matchWithFn
      ? Number(matchWithFn[4])
      : matchBare
        ? Number(matchBare[3])
        : undefined

    const target = file ?? raw
    const isInternal =
      /node_modules|node:internal|^internal\/|webpack-internal/.test(target)

    return { raw, fn, file, line, column, isInternal }
  })

  return { errorType, message, frames }
}

export type StackTraceVariant = "minimal" | "card"

interface StackTraceContextValue {
  trace: string
  parsed: ParsedStackTrace
  variant: StackTraceVariant
  open: boolean
  showInternal: boolean
  setShowInternal: React.Dispatch<React.SetStateAction<boolean>>
  onFileClick?: (file: string, line?: number, column?: number) => void
  disableMotion: boolean
}

const StackTraceContext = React.createContext<StackTraceContextValue>({
  trace: "",
  parsed: { errorType: "Error", message: "", frames: [] },
  variant: "minimal",
  open: true,
  showInternal: false,
  setShowInternal: () => {},
  onFileClick: undefined,
  disableMotion: false,
})

export function useStackTrace() {
  return React.useContext(StackTraceContext)
}

export interface StackTraceProps extends React.ComponentProps<"div"> {
  /** Raw stack trace string */
  trace: string
  /** Visual surface: "minimal" (modern borderless Agent row) or "card" (boxed container) */
  variant?: StackTraceVariant
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Initially display node_modules / runtime internal frames */
  defaultShowInternal?: boolean
  /** Callback when a clickable source frame is activated */
  onFileClick?: (file: string, line?: number, column?: number) => void
  disableMotion?: boolean
}

function StackTrace({
  trace,
  variant = "minimal",
  open: controlledOpen,
  defaultOpen = true,
  onOpenChange,
  defaultShowInternal = false,
  onFileClick,
  disableMotion = false,
  className,
  children,
  ...props
}: StackTraceProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const [showInternal, setShowInternal] = React.useState(defaultShowInternal)
  const isControlled = controlledOpen !== undefined
  const resolvedOpen = isControlled ? controlledOpen : uncontrolledOpen

  const handleOpenChange = React.useCallback(
    (next: boolean) => {
      if (!isControlled) setUncontrolledOpen(next)
      onOpenChange?.(next)
    },
    [isControlled, onOpenChange]
  )

  const parsed = React.useMemo(() => parseStackTrace(trace), [trace])

  const ctx = React.useMemo<StackTraceContextValue>(
    () => ({
      trace,
      parsed,
      variant,
      open: resolvedOpen,
      showInternal,
      setShowInternal,
      onFileClick,
      disableMotion,
    }),
    [
      trace,
      parsed,
      variant,
      resolvedOpen,
      showInternal,
      onFileClick,
      disableMotion,
    ]
  )

  return (
    <StackTraceContext.Provider value={ctx}>
      <div
        data-slot="stack-trace"
        data-variant={variant}
        data-open={resolvedOpen ? "true" : "false"}
        className={cn(
          "flex w-full min-w-0 flex-col text-xs",
          variant === "card" &&
            "overflow-hidden rounded-3xl border border-destructive/30 bg-destructive/[0.04] backdrop-blur-md",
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
    </StackTraceContext.Provider>
  )
}

function StackTraceHeader({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const { variant } = useStackTrace()

  return (
    <div
      data-slot="stack-trace-header"
      className={cn(
        "flex items-center justify-between gap-1.5",
        variant === "card" ? "px-3 py-2" : "px-0 py-0",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

function StackTraceError({
  className,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  ...props
}: React.ComponentProps<typeof CollapsibleTrigger>) {
  const { parsed, variant, open, disableMotion } = useStackTrace()

  const liquid = useLiquidInteraction({
    disabled: disableMotion,
    pressScale: 1.012,
    maxDrag: 4,
    dragFactor: 0.11,
    sheenSize: 160,
    sheenOpacity: 0.16,
  })

  const motionRender = React.useMemo(() => {
    if (props.render) return props.render
    if (liquid.isStatic) return undefined
    return <motion.button style={liquid.motionStyle} />
  }, [props.render, liquid.isStatic, liquid.motionStyle])

  return (
    <CollapsibleTrigger
      data-slot="stack-trace-error"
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
        "relative flex min-w-0 flex-1 cursor-pointer items-center gap-2 overflow-hidden text-left transition-colors select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive/40",
        variant === "minimal"
          ? "rounded-xl px-2 py-1.5 hover:bg-muted/55 dark:hover:bg-muted/40"
          : "rounded-2xl px-1.5 py-1 hover:bg-destructive/8",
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

      <span className="relative z-10 flex min-w-0 flex-1 items-center gap-2">
        <AlertTriangleIcon className="size-3.5 shrink-0 text-destructive" />
        <span className="shrink-0 font-mono text-xs font-semibold text-destructive">
          {parsed.errorType}
        </span>
        <span className="truncate text-xs text-foreground/90">
          {parsed.message}
        </span>
        <ChevronDownIcon
          className={cn(
            "ml-auto size-3.5 shrink-0 text-muted-foreground transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </span>
    </CollapsibleTrigger>
  )
}

function StackTraceActions({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="stack-trace-actions"
      className={cn("flex shrink-0 items-center gap-1", className)}
      {...props}
    />
  )
}

function StackTraceCopyButton({
  variant = "ghost",
  size = "icon-xs",
  className,
  disableMotion: localDisableMotion = false,
  ...props
}: Omit<ButtonProps, "onClick" | "children">) {
  const { trace, disableMotion: rootDisableMotion } = useStackTrace()
  const { disabled: globalDisabled } = useVelvetMotion()
  const micro = useVelvetSpring("micro")
  const [copied, setCopied] = React.useState(false)
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const isStatic = localDisableMotion || rootDisableMotion || globalDisabled

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const handleCopy = async () => {
    if (!trace) return
    try {
      await navigator.clipboard.writeText(trace)
      setCopied(true)
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => setCopied(false), 1600)
    } catch {
      // Ignore clipboard failure
    }
  }

  return (
    <Button
      type="button"
      data-slot="stack-trace-copy-button"
      variant={variant}
      size={size}
      disableMotion={localDisableMotion || rootDisableMotion}
      onClick={handleCopy}
      aria-label={copied ? "Copied trace" : "Copy stack trace"}
      className={cn("rounded-xl text-muted-foreground hover:text-foreground", className)}
      {...props}
    >
      {isStatic ? (
        copied ? (
          <CheckIcon className="size-3.5" />
        ) : (
          <CopyIcon className="size-3.5" />
        )
      ) : (
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={copied ? "copied" : "copy"}
            initial={{ opacity: 0, scale: 0.55 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.55 }}
            transition={micro}
            className="inline-flex items-center justify-center"
          >
            {copied ? (
              <CheckIcon className="size-3.5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <CopyIcon className="size-3.5" />
            )}
          </motion.span>
        </AnimatePresence>
      )}
    </Button>
  )
}

function StackTraceContent({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const { variant, open, disableMotion } = useStackTrace()
  const isMinimal = variant === "minimal"

  return (
    <VelvetSpringCollapse open={open} spring="bouncy" disableMotion={disableMotion}>
      <div className={isMinimal ? "pt-1 pb-0.5" : undefined}>
        <div
          data-slot="stack-trace-content"
          className={cn(
            isMinimal
              ? "ml-3 border-l-2 border-destructive/35 py-0.5 pr-1 pl-3.5"
              : "border-t border-destructive/20 bg-background/55 px-3.5 py-2.5",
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

function StackTraceFrames({ className }: { className?: string }) {
  const { parsed, showInternal, setShowInternal, onFileClick, disableMotion } =
    useStackTrace()

  const internalCount = parsed.frames.filter((f) => f.isInternal).length
  const visibleFrames = showInternal
    ? parsed.frames
    : parsed.frames.filter((f) => !f.isInternal)

  return (
    <div
      data-slot="stack-trace-frames"
      className={cn("flex flex-col gap-1 font-mono text-[11.5px]", className)}
    >
      {visibleFrames.map((frame, index) => (
        <div
          key={`${frame.raw}-${index}`}
          data-internal={frame.isInternal ? "true" : "false"}
          className={cn(
            "flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 rounded-lg px-2 py-1",
            frame.isInternal
              ? "text-muted-foreground/65"
              : "bg-muted/45 text-foreground"
          )}
        >
          <span className="truncate font-medium">
            {frame.fn ?? "<anonymous>"}
          </span>
          {frame.file ? (
            onFileClick ? (
              <button
                type="button"
                onClick={() => onFileClick(frame.file!, frame.line, frame.column)}
                className="cursor-pointer truncate text-[11px] text-primary hover:underline"
              >
                {frame.file}
                {frame.line !== undefined ? `:${frame.line}` : ""}
                {frame.column !== undefined ? `:${frame.column}` : ""}
              </button>
            ) : (
              <span className="truncate text-[11px] text-muted-foreground">
                {frame.file}
                {frame.line !== undefined ? `:${frame.line}` : ""}
                {frame.column !== undefined ? `:${frame.column}` : ""}
              </span>
            )
          ) : (
            <span className="truncate text-[11px] text-muted-foreground">
              {frame.raw}
            </span>
          )}
        </div>
      ))}

      {internalCount > 0 ? (
        <div className="pt-1">
          <Button
            type="button"
            variant="ghost"
            size="xs"
            disableMotion={disableMotion}
            onClick={() => setShowInternal((prev) => !prev)}
            className="h-6 rounded-full px-2 text-[11px] text-muted-foreground hover:text-foreground"
          >
            {showInternal
              ? `Hide ${internalCount} internal ${internalCount === 1 ? "frame" : "frames"}`
              : `Show ${internalCount} internal ${internalCount === 1 ? "frame" : "frames"}`}
          </Button>
        </div>
      ) : null}
    </div>
  )
}

export {
  StackTrace,
  StackTraceActions,
  StackTraceContent,
  StackTraceCopyButton,
  StackTraceError,
  StackTraceFrames,
  StackTraceHeader,
}
