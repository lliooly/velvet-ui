"use client"

import * as React from "react"
import {
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
  TerminalIcon,
  WrapTextIcon,
} from "lucide-react"
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "motion/react"

import {
  useVelvetMotion,
  useVelvetSpring,
  useVelvetTransition,
  velvetDuration,
  velvetEase,
  velvetSprings,
} from "@/lib/motion"
import { cn } from "@/lib/utils"
import { Button, type ButtonProps } from "@/components/ui/button"
import { ProgressiveBlur } from "@/components/ui/progressive-blur"

interface CodeBlockContextValue {
  code: string
  language?: string
  wrap: boolean
  setWrap: React.Dispatch<React.SetStateAction<boolean>>
  collapsed: boolean
  setCollapsed: React.Dispatch<React.SetStateAction<boolean>>
  collapsible: boolean
  disableMotion: boolean
}

const CodeBlockContext = React.createContext<CodeBlockContextValue>({
  code: "",
  language: undefined,
  wrap: false,
  setWrap: () => {},
  collapsed: false,
  setCollapsed: () => {},
  collapsible: false,
  disableMotion: false,
})

export function useCodeBlock() {
  return React.useContext(CodeBlockContext)
}

export interface CodeBlockProps extends React.ComponentProps<"div"> {
  /** Raw code string used for fallback rendering and clipboard copy */
  code: string
  /** Optional language label (e.g. "tsx", "bash", "json") */
  language?: string
  /** Initial soft line-wrap state */
  defaultWrap?: boolean
  /** Enables a collapsible max-height preview with expand/collapse toggle */
  collapsible?: boolean
  /** Initial collapsed state when collapsible is true */
  defaultCollapsed?: boolean
  /** Disables Velvet spring animations inside the code block */
  disableMotion?: boolean
}

function CodeBlock({
  code,
  language,
  defaultWrap = false,
  collapsible = false,
  defaultCollapsed = false,
  disableMotion = false,
  className,
  children,
  ...props
}: CodeBlockProps) {
  const [wrap, setWrap] = React.useState(defaultWrap)
  const [collapsed, setCollapsed] = React.useState(
    collapsible ? defaultCollapsed : false
  )

  const ctx = React.useMemo<CodeBlockContextValue>(
    () => ({
      code,
      language,
      wrap,
      setWrap,
      collapsed,
      setCollapsed,
      collapsible,
      disableMotion,
    }),
    [code, language, wrap, collapsed, collapsible, disableMotion]
  )

  return (
    <CodeBlockContext.Provider value={ctx}>
      <div
        data-slot="code-block"
        data-language={language}
        data-wrap={wrap ? "true" : "false"}
        data-collapsed={collapsed ? "true" : "false"}
        className={cn(
          "group/code-block relative flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border/80 bg-muted/40 text-sm backdrop-blur-md dark:border-border/85 dark:bg-muted/25",
          className
        )}
        {...props}
      >
        {children}
      </div>
    </CodeBlockContext.Provider>
  )
}

function CodeBlockHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="code-block-header"
      className={cn(
        "flex items-center justify-between gap-2 border-b border-border/60 bg-background/60 px-3.5 py-2 text-xs text-muted-foreground dark:bg-background/35",
        className
      )}
      {...props}
    />
  )
}

export interface CodeBlockTitleProps extends React.ComponentProps<"div"> {
  /** Show a leading terminal icon when no custom icon is provided */
  showIcon?: boolean
}

function CodeBlockTitle({
  className,
  showIcon = false,
  children,
  ...props
}: CodeBlockTitleProps) {
  const { language } = useCodeBlock()

  return (
    <div
      data-slot="code-block-title"
      className={cn(
        "flex min-w-0 items-center gap-1.5 font-mono text-[11.5px] font-medium tracking-tight text-muted-foreground",
        className
      )}
      {...props}
    >
      {showIcon ? <TerminalIcon className="size-3.5 shrink-0 opacity-75" /> : null}
      <span className="truncate">{children ?? language ?? "text"}</span>
    </div>
  )
}

function CodeBlockActions({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="code-block-actions"
      className={cn("flex shrink-0 items-center gap-1", className)}
      {...props}
    />
  )
}

export interface CodeBlockCopyButtonProps
  extends Omit<ButtonProps, "onClick" | "children"> {
  /** Optional override text to copy instead of the parent CodeBlock code */
  value?: string
  /** Duration in ms to show the copied checkmark state */
  copiedDuration?: number
  /** Callback fired after successful clipboard write */
  onCopied?: (value: string) => void
  /** Optional text label rendered alongside the icon */
  copyLabel?: string
  /** Optional text label rendered while copied */
  copiedLabel?: string
}

function CodeBlockCopyButton({
  value,
  copiedDuration = 1800,
  onCopied,
  copyLabel,
  copiedLabel,
  className,
  variant = "ghost",
  size,
  disableMotion: localDisableMotion = false,
  ...props
}: CodeBlockCopyButtonProps) {
  const { code, disableMotion: rootDisableMotion } = useCodeBlock()
  const { disabled: globalDisabled } = useVelvetMotion()
  const micro = useVelvetSpring("micro")
  const [copied, setCopied] = React.useState(false)
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  const isStatic = localDisableMotion || rootDisableMotion || globalDisabled
  const textToCopy = value ?? code
  const resolvedSize = size ?? (copyLabel ? "xs" : "icon-xs")

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const handleCopy = React.useCallback(async () => {
    if (!textToCopy) return
    try {
      await navigator.clipboard.writeText(textToCopy)
      setCopied(true)
      onCopied?.(textToCopy)
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => setCopied(false), copiedDuration)
    } catch {
      // Clipboard API may be unavailable in insecure contexts
    }
  }, [textToCopy, onCopied, copiedDuration])

  return (
    <Button
      type="button"
      data-slot="code-block-copy-button"
      data-copied={copied ? "true" : "false"}
      variant={variant}
      size={resolvedSize}
      disableMotion={localDisableMotion || rootDisableMotion}
      onClick={handleCopy}
      aria-label={copied ? (copiedLabel ?? "Copied") : (copyLabel ?? "Copy code")}
      className={cn(
        "rounded-xl text-muted-foreground hover:text-foreground",
        copied && "text-foreground",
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
          {copied ? (
            <motion.span
              key="copied"
              initial={{ opacity: 0, scale: 0.55 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.55 }}
              transition={micro}
              className="inline-flex items-center justify-center"
            >
              <CheckIcon className="size-3.5" />
            </motion.span>
          ) : (
            <motion.span
              key="copy"
              initial={{ opacity: 0, scale: 0.55 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.55 }}
              transition={micro}
              className="inline-flex items-center justify-center"
            >
              <CopyIcon className="size-3.5" />
            </motion.span>
          )}
        </AnimatePresence>
      )}
      {copyLabel ? (
        <span>{copied ? (copiedLabel ?? "Copied") : copyLabel}</span>
      ) : null}
    </Button>
  )
}

export interface CodeBlockWrapButtonProps
  extends Omit<ButtonProps, "onClick" | "children"> {
  label?: string
}

function CodeBlockWrapButton({
  label,
  className,
  variant = "ghost",
  size,
  disableMotion: localDisableMotion = false,
  ...props
}: CodeBlockWrapButtonProps) {
  const { wrap, setWrap, disableMotion: rootDisableMotion } = useCodeBlock()
  const resolvedSize = size ?? (label ? "xs" : "icon-xs")

  return (
    <Button
      type="button"
      data-slot="code-block-wrap-button"
      data-pressed={wrap ? "true" : "false"}
      aria-pressed={wrap}
      aria-label={label ?? (wrap ? "Disable line wrap" : "Enable line wrap")}
      variant={variant}
      size={resolvedSize}
      disableMotion={localDisableMotion || rootDisableMotion}
      onClick={() => setWrap((prev) => !prev)}
      className={cn(
        "rounded-xl text-muted-foreground hover:text-foreground",
        wrap && "bg-muted text-foreground",
        className
      )}
      {...props}
    >
      <WrapTextIcon className="size-3.5" />
      {label ? <span>{label}</span> : null}
    </Button>
  )
}

export interface CodeBlockContentProps extends React.ComponentProps<"div"> {
  /** Renders line numbers beside the default plain-text code renderer */
  showLineNumbers?: boolean
  /** Collapsed preview height in px when parent CodeBlock has collapsible={true} */
  collapsedHeight?: number
  /** Label shown on the expand toggle when collapsed */
  expandLabel?: string
  /** Label shown on the collapse toggle when expanded */
  collapseLabel?: string
}

function CodeBlockContent({
  showLineNumbers = false,
  collapsedHeight = 220,
  expandLabel = "Expand code",
  collapseLabel = "Collapse code",
  className,
  children,
  ...props
}: CodeBlockContentProps) {
  const {
    code,
    wrap,
    collapsed,
    setCollapsed,
    collapsible,
    disableMotion: rootDisableMotion,
  } = useCodeBlock()
  const { timeScale, disabled: globalDisabled } = useVelvetMotion()
  const fadeTransition = useVelvetTransition({
    duration: velvetDuration.fast,
    ease: velvetEase,
  })
  const isStatic = rootDisableMotion || globalDisabled

  const bodyRef = React.useRef<HTMLDivElement | null>(null)
  const hasMeasuredRef = React.useRef(false)
  const [hasMeasured, setHasMeasured] = React.useState(false)
  const [isOverflowing, setIsOverflowing] = React.useState(true)

  const springConfig = React.useMemo(() => {
    const base = velvetSprings[collapsed ? "velvet" : "bouncy"]
    if (isStatic) return { stiffness: 1000, damping: 100, mass: 0.1 }
    return {
      stiffness: base.stiffness * timeScale * timeScale,
      damping: base.damping * timeScale,
      mass: base.mass,
    }
  }, [collapsed, isStatic, timeScale])

  const rawHeight = useMotionValue(collapsedHeight)
  const springHeight = useSpring(rawHeight, springConfig)
  const clampedHeight = useTransform(springHeight, (v) => Math.max(0, v))

  React.useLayoutEffect(() => {
    if (!collapsible) return
    const el = bodyRef.current
    if (!el) return

    const syncHeight = (fromObserver: boolean) => {
      const fullHeight = el.offsetHeight
      const overflows = fullHeight > collapsedHeight + 8
      if (fromObserver) {
        setIsOverflowing(overflows)
      }
      const target =
        collapsed && overflows ? collapsedHeight : fullHeight

      if (!hasMeasuredRef.current) {
        rawHeight.jump(target)
        springHeight.jump(target)
        hasMeasuredRef.current = true
        if (fromObserver) setHasMeasured(true)
        return
      }
      rawHeight.set(target)
    }

    syncHeight(false)

    if (typeof ResizeObserver === "undefined") {
      const raf = requestAnimationFrame(() => setHasMeasured(true))
      return () => cancelAnimationFrame(raf)
    }

    const observer = new ResizeObserver(() => {
      setHasMeasured(true)
      syncHeight(true)
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [collapsible, collapsed, collapsedHeight, wrap, rawHeight, springHeight])

  const lines = React.useMemo(() => {
    if (!showLineNumbers || children) return []
    return code.replace(/\n$/, "").split("\n")
  }, [code, showLineNumbers, children])

  const body = (
    <div ref={bodyRef} className="w-full min-w-0">
      {children ? (
        <div
          className={cn(
            "p-3.5 font-mono text-[13px] leading-relaxed [&_pre]:m-0! [&_pre]:bg-transparent! [&_pre]:p-0!",
            wrap
              ? "[&_code]:break-words [&_code]:whitespace-pre-wrap [&_pre]:whitespace-pre-wrap"
              : "[&_pre]:overflow-x-auto"
          )}
        >
          {children}
        </div>
      ) : (
        <pre
          className={cn(
            "m-0 overflow-x-auto p-3.5 font-mono text-[13px] leading-relaxed text-foreground/95",
            wrap && "break-words whitespace-pre-wrap"
          )}
        >
          {showLineNumbers ? (
            <code className="grid min-w-full">
              {lines.map((line, index) => (
                <span key={index} className="grid grid-cols-[2.25rem_1fr] gap-3">
                  <span
                    aria-hidden="true"
                    className="text-right text-[11.5px] text-muted-foreground/55 select-none tabular-nums"
                  >
                    {index + 1}
                  </span>
                  <span className="min-w-0">{line || " "}</span>
                </span>
              ))}
            </code>
          ) : (
            <code>{code}</code>
          )}
        </pre>
      )}
    </div>
  )

  const showCollapsibleControls = collapsible && isOverflowing

  return (
    <div
      data-slot="code-block-content"
      className={cn("relative min-w-0", className)}
      {...props}
    >
      <div className="relative overflow-hidden">
        {collapsible && !isStatic ? (
          <motion.div
            style={{
              height: hasMeasured ? clampedHeight : collapsed ? collapsedHeight : "auto",
            }}
            className="overflow-hidden will-change-[height]"
          >
            {body}
          </motion.div>
        ) : (
          <div
            style={
              showCollapsibleControls && collapsed
                ? { maxHeight: collapsedHeight }
                : undefined
            }
            className={cn(showCollapsibleControls && collapsed && "overflow-hidden")}
          >
            {body}
          </div>
        )}

        {showCollapsibleControls ? (
          <AnimatePresence initial={false}>
            {collapsed ? (
              <motion.div
                key="code-progressive-blur"
                initial={isStatic ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={isStatic ? undefined : { opacity: 0 }}
                transition={fadeTransition}
                className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24"
              >
                <ProgressiveBlur
                  direction="bottom"
                  blur={14}
                  layers={5}
                  className="h-full"
                />
              </motion.div>
            ) : null}
          </AnimatePresence>
        ) : null}

        {showCollapsibleControls && collapsed ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-2.5 z-20 flex justify-center">
            <Button
              type="button"
              variant="outline"
              size="xs"
              data-slot="code-block-collapse-trigger"
              disableMotion={rootDisableMotion}
              onClick={() => setCollapsed(false)}
              className="pointer-events-auto rounded-full border-border/80 bg-background/85 px-3 text-[11.5px] text-foreground shadow-[0_6px_18px_-8px_rgba(0,0,0,0.28)] backdrop-blur-md"
            >
              <span>{expandLabel}</span>
              <ChevronDownIcon className="size-3.5 opacity-80" />
            </Button>
          </div>
        ) : null}
      </div>

      {showCollapsibleControls && !collapsed ? (
        <div className="flex items-center justify-center pb-2">
          <Button
            type="button"
            variant="ghost"
            size="xs"
            data-slot="code-block-collapse-trigger"
            disableMotion={rootDisableMotion}
            onClick={() => setCollapsed(true)}
            className="rounded-full text-[11.5px] text-muted-foreground hover:text-foreground"
          >
            <span>{collapseLabel}</span>
            <ChevronDownIcon className="size-3.5 rotate-180 opacity-80" />
          </Button>
        </div>
      ) : null}
    </div>
  )
}

export {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
  CodeBlockWrapButton,
}
