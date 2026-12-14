"use client"

import * as React from "react"
import {
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
  TerminalIcon,
  Trash2Icon,
} from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import {
  useLiquidInteraction,
  useVelvetAutoCollapse,
  useVelvetMotion,
  useVelvetSpring,
  useVelvetTransition,
  VelvetSpringCollapse,
} from "@/lib/motion"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button, type ButtonProps } from "@/components/ui/button"
import { ProgressiveBlur } from "@/components/ui/progressive-blur"
import { TextShimmer } from "@/components/ui/shimmer"
import { Spinner } from "@/components/ui/spinner"

interface TerminalContextValue {
  output: string
  command?: string
  isStreaming: boolean
  exitCode?: number
  collapsible: boolean
  open: boolean
  toggleOpen: () => void
  onClear?: () => void
  disableMotion: boolean
}

const TerminalContext = React.createContext<TerminalContextValue>({
  output: "",
  command: undefined,
  isStreaming: false,
  exitCode: undefined,
  collapsible: true,
  open: true,
  toggleOpen: () => {},
  onClear: undefined,
  disableMotion: false,
})

export function useTerminal() {
  return React.useContext(TerminalContext)
}

export interface TerminalProps extends React.ComponentProps<"div"> {
  /** Raw stdout/stderr log content */
  output: string
  /** Optional command string shown in the header */
  command?: string
  /** Indicates live command execution (enables shimmer, auto-scroll, and cursor) */
  isStreaming?: boolean
  /** Optional exit status code (0 = success, non-zero = error) */
  exitCode?: number
  /** Allows collapsing the terminal output into the header bar */
  collapsible?: boolean
  /** Controlled expanded state */
  open?: boolean
  /** Initial expanded state (defaults to true) */
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Automatically opens when streaming starts and collapses once execution finishes */
  autoCollapse?: boolean
  /** Delay in ms before auto-collapsing after streaming stops */
  autoCollapseDelay?: number
  /** Optional callback to clear terminal output */
  onClear?: () => void
  disableMotion?: boolean
}

function Terminal({
  output,
  command,
  isStreaming = false,
  exitCode,
  collapsible = true,
  open: controlledOpen,
  defaultOpen = true,
  onOpenChange,
  autoCollapse = true,
  autoCollapseDelay = 850,
  onClear,
  disableMotion = false,
  className,
  children,
  ...props
}: TerminalProps) {
  const { open: autoOpen, setOpen } = useVelvetAutoCollapse({
    enabled: collapsible && autoCollapse,
    active: isStreaming,
    completed: !isStreaming && (exitCode === undefined || exitCode === 0),
    delay: autoCollapseDelay,
    open: controlledOpen,
    defaultOpen,
    onOpenChange,
  })
  const resolvedOpen = collapsible ? autoOpen : true

  const toggleOpen = React.useCallback(() => {
    if (!collapsible) return
    setOpen(!resolvedOpen)
  }, [collapsible, resolvedOpen, setOpen])

  const ctx = React.useMemo<TerminalContextValue>(
    () => ({
      output,
      command,
      isStreaming,
      exitCode,
      collapsible,
      open: resolvedOpen,
      toggleOpen,
      onClear,
      disableMotion,
    }),
    [
      output,
      command,
      isStreaming,
      exitCode,
      collapsible,
      resolvedOpen,
      toggleOpen,
      onClear,
      disableMotion,
    ]
  )

  return (
    <TerminalContext.Provider value={ctx}>
      <div
        data-slot="terminal"
        data-streaming={isStreaming ? "true" : "false"}
        data-open={resolvedOpen ? "true" : "false"}
        className={cn(
          "relative flex min-h-12 w-full min-w-0 flex-col overflow-hidden rounded-3xl border border-border/80 bg-zinc-950/95 text-zinc-100 shadow-[0_12px_32px_-16px_rgba(0,0,0,0.4)] dark:border-border/85",
          className
        )}
        {...props}
      >
        {children}
      </div>
    </TerminalContext.Provider>
  )
}

function TerminalHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="terminal-header"
      className={cn(
        "pointer-events-none absolute inset-x-0 top-0 z-20 flex h-12 items-center justify-between gap-2 px-3 text-xs text-zinc-400",
        className
      )}
      {...props}
    />
  )
}

function TerminalTitle({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const { command, isStreaming, collapsible, open, toggleOpen, disableMotion } =
    useTerminal()
  const label = children ?? command ?? "Terminal"

  const liquid = useLiquidInteraction({
    disabled: disableMotion || !collapsible,
    pressScale: 1.028,
    maxDrag: 4,
    dragFactor: 0.14,
    sheenSize: 110,
    sheenOpacity: 0.18,
  })

  const pillClassName =
    "pointer-events-auto relative inline-flex h-7 max-w-[65%] min-w-0 items-center gap-1.5 overflow-hidden rounded-full border border-white/12 bg-zinc-900/72 px-2.5 font-mono text-[11.5px] text-zinc-200 shadow-[0_6px_18px_-8px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-md backdrop-saturate-150 transition-colors select-none"

  const inner = (
    <span className="relative z-10 inline-flex min-w-0 items-center gap-1.5">
      {isStreaming ? (
        <Spinner
          disableMotion={disableMotion}
          className="size-3.5 shrink-0 text-zinc-200"
        />
      ) : (
        <TerminalIcon className="size-3.5 shrink-0 text-zinc-400" />
      )}
      <span className="truncate">
        {isStreaming ? (
          <TextShimmer
            disableMotion={disableMotion}
            className="font-mono text-[11.5px] [--foreground:#ffffff] [--muted-foreground:#a1a1aa]"
          >
            {label}
          </TextShimmer>
        ) : (
          label
        )}
      </span>
      {collapsible ? (
        <ChevronDownIcon
          className={cn(
            "size-3.5 shrink-0 text-zinc-400 transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      ) : null}
    </span>
  )

  if (collapsible) {
    if (liquid.isStatic) {
      return (
        <button
          type="button"
          data-slot="terminal-title"
          aria-expanded={open}
          onClick={toggleOpen}
          className={cn(
            pillClassName,
            "cursor-pointer text-left hover:border-white/20 hover:bg-zinc-800/80 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/25",
            className
          )}
        >
          {inner}
        </button>
      )
    }

    return (
      <motion.button
        type="button"
        data-slot="terminal-title"
        aria-expanded={open}
        style={liquid.motionStyle}
        onPointerEnter={liquid.handlers.onPointerEnter}
        onPointerMove={liquid.handlers.onPointerMove}
        onPointerLeave={liquid.handlers.onPointerLeave}
        onPointerDown={liquid.handlers.onPointerDown}
        onClick={toggleOpen}
        className={cn(
          pillClassName,
          "cursor-pointer text-left hover:border-white/20 hover:bg-zinc-800/80 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/25",
          className
        )}
      >
        {liquid.isActive ? (
          <motion.span
            aria-hidden="true"
            style={liquid.sheenStyle}
            className="pointer-events-none absolute inset-0 rounded-[inherit]"
          />
        ) : null}
        {inner}
      </motion.button>
    )
  }

  return (
    <div
      data-slot="terminal-title"
      className={cn(pillClassName, className)}
      {...props}
    >
      {inner}
    </div>
  )
}

function TerminalStatus({ className }: { className?: string }) {
  const { isStreaming, exitCode } = useTerminal()

  if (isStreaming) {
    return (
      <Badge
        variant="outline"
        disableMotion
        className={cn(
          "h-7 rounded-full border-white/15 bg-zinc-900/72 px-2.5 font-mono text-[10.5px] text-zinc-200 shadow-[0_6px_18px_-8px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-md backdrop-saturate-150",
          className
        )}
      >
        running
      </Badge>
    )
  }

  if (exitCode === undefined) return null

  return (
    <Badge
      variant="outline"
      disableMotion
      className={cn(
        "h-7 rounded-full px-2.5 font-mono text-[10.5px] shadow-[0_6px_18px_-8px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-md backdrop-saturate-150",
        exitCode === 0
          ? "border-emerald-400/30 bg-emerald-950/65 text-emerald-300"
          : "border-red-400/30 bg-red-950/65 text-red-300",
        className
      )}
    >
      exit {exitCode}
    </Badge>
  )
}

function TerminalActions({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="terminal-actions"
      className={cn(
        "pointer-events-auto flex shrink-0 items-center gap-1.5",
        className
      )}
      {...props}
    />
  )
}

function TerminalCopyButton({
  className,
  variant = "ghost",
  size = "icon-xs",
  disableMotion: localDisableMotion = false,
  ...props
}: Omit<ButtonProps, "onClick" | "children">) {
  const { output, disableMotion: rootDisableMotion } = useTerminal()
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
    if (!output) return
    try {
      await navigator.clipboard.writeText(output)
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
      data-slot="terminal-copy-button"
      variant={variant}
      size={size}
      disableMotion={localDisableMotion || rootDisableMotion}
      onClick={handleCopy}
      aria-label={copied ? "Copied output" : "Copy output"}
      className={cn(
        "size-7 rounded-full border border-white/12 bg-zinc-900/72 text-zinc-300 shadow-[0_6px_18px_-8px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-md backdrop-saturate-150 hover:border-white/20 hover:bg-zinc-800/80 hover:text-white dark:hover:bg-zinc-800/80",
        className
      )}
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
              <CheckIcon className="size-3.5 text-emerald-400" />
            ) : (
              <CopyIcon className="size-3.5" />
            )}
          </motion.span>
        </AnimatePresence>
      )}
    </Button>
  )
}

function TerminalClearButton({
  className,
  variant = "ghost",
  size = "icon-xs",
  disableMotion: localDisableMotion = false,
  ...props
}: Omit<ButtonProps, "onClick" | "children">) {
  const { onClear, disableMotion: rootDisableMotion } = useTerminal()
  if (!onClear) return null

  return (
    <Button
      type="button"
      data-slot="terminal-clear-button"
      variant={variant}
      size={size}
      disableMotion={localDisableMotion || rootDisableMotion}
      onClick={onClear}
      aria-label="Clear terminal"
      className={cn(
        "size-7 rounded-full border border-white/12 bg-zinc-900/72 text-zinc-300 shadow-[0_6px_18px_-8px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-md backdrop-saturate-150 hover:border-white/20 hover:bg-zinc-800/80 hover:text-white dark:hover:bg-zinc-800/80",
        className
      )}
      {...props}
    >
      <Trash2Icon className="size-3.5" />
    </Button>
  )
}

export interface TerminalContentProps extends React.ComponentProps<"div"> {
  maxHeight?: number
  /** Show subtle top ProgressiveBlur edge feathering */
  progressiveBlur?: boolean
}

function TerminalContent({
  maxHeight = 240,
  progressiveBlur = true,
  className,
  style,
  children,
  ...props
}: TerminalContentProps) {
  const { output, isStreaming, open, disableMotion } = useTerminal()
  const { disabled: globalDisabled } = useVelvetMotion()
  const cursorTransition = useVelvetTransition({
    duration: 0.9,
    repeat: Infinity,
    repeatType: "reverse",
    ease: "easeInOut",
  })
  const viewportRef = React.useRef<HTMLDivElement | null>(null)
  const isStatic = disableMotion || globalDisabled

  React.useEffect(() => {
    const el = viewportRef.current
    if (!el) return
    el.scrollTop = el.scrollHeight
  }, [output, isStreaming])

  return (
    <VelvetSpringCollapse open={open} spring="bouncy" disableMotion={disableMotion}>
      <div className="relative min-w-0">
        {progressiveBlur ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-16"
          >
            <ProgressiveBlur
              direction="top"
              blur={14}
              layers={6}
              tint={false}
              className="h-16"
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(to bottom, rgba(9,9,11,0.88) 0%, rgba(9,9,11,0.52) 48%, rgba(9,9,11,0) 100%)",
              }}
            />
          </div>
        ) : null}

        <div
          ref={viewportRef}
          data-slot="terminal-content"
          style={{ maxHeight, ...style }}
          className={cn(
            "no-scrollbar overflow-auto px-3.5 pt-14 pb-3.5 font-mono text-[12px] leading-relaxed text-zinc-200",
            className
          )}
          {...props}
        >
          {children ?? (
            <pre className="m-0 break-words whitespace-pre-wrap">
              {output || (
                <span className="text-zinc-500">Waiting for output...</span>
              )}
              {isStreaming ? (
                isStatic ? (
                  <span className="ml-1 inline-block h-3.5 w-1.5 translate-y-[2px] rounded-full bg-zinc-200" />
                ) : (
                  <motion.span
                    aria-hidden="true"
                    initial={{ opacity: 0.25 }}
                    animate={{ opacity: 0.95 }}
                    transition={cursorTransition}
                    className="ml-1 inline-block h-3.5 w-1.5 translate-y-[2px] rounded-full bg-zinc-200"
                  />
                )
              ) : null}
            </pre>
          )}
        </div>
      </div>
    </VelvetSpringCollapse>
  )
}

export {
  Terminal,
  TerminalActions,
  TerminalClearButton,
  TerminalContent,
  TerminalCopyButton,
  TerminalHeader,
  TerminalStatus,
  TerminalTitle,
}
