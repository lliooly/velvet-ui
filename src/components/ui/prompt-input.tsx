"use client"

import * as React from "react"
import { ArrowUpIcon, FileIcon, SquareIcon, XIcon } from "lucide-react"
import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react"

import {
  useTapSafeTrigger,
  useVelvetLayoutEnabled,
  useVelvetMotion,
  useVelvetSpring,
  useVelvetTransition,
  velvetDuration,
  velvetEase,
  velvetSprings,
} from "@/lib/motion"
import { cn } from "@/lib/utils"
import { Button, type ButtonProps } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

export type PromptInputStatus = "ready" | "submitted" | "streaming" | "error"

interface PromptInputContextValue {
  status: PromptInputStatus
  disabled: boolean
  isEmpty: boolean
  setIsEmpty: (empty: boolean) => void
  onStop?: () => void
  onFilesAdd?: (files: File[]) => void
  requestSubmit: () => void
  triggerClickPulse: () => void
  disableMotion: boolean
}

const PromptInputContext = React.createContext<PromptInputContextValue>({
  status: "ready",
  disabled: false,
  isEmpty: true,
  setIsEmpty: () => {},
  onStop: undefined,
  onFilesAdd: undefined,
  requestSubmit: () => {},
  triggerClickPulse: () => {},
  disableMotion: false,
})

export function usePromptInput() {
  return React.useContext(PromptInputContext)
}

export interface PromptInputProps extends React.ComponentProps<"form"> {
  /** Generation status controlling the submit/stop button state */
  status?: PromptInputStatus
  /** Disables textarea and actions */
  disabled?: boolean
  /** Callback invoked when the user clicks Stop while streaming/submitted */
  onStop?: () => void
  /** Callback invoked when files are dropped onto the composer or pasted into the textarea */
  onFilesAdd?: (files: File[]) => void
  /** Disables Velvet spring animations inside the prompt composer */
  disableMotion?: boolean
}

function PromptInput({
  status = "ready",
  disabled = false,
  onStop,
  onFilesAdd,
  disableMotion = false,
  className,
  style,
  onDragOver,
  onDragLeave,
  onDrop,
  children,
  ...props
}: PromptInputProps) {
  const { timeScale, disabled: globalDisabled } = useVelvetMotion()
  const isStatic = disableMotion || globalDisabled || disabled
  const formRef = React.useRef<HTMLFormElement | null>(null)
  const [isEmpty, setIsEmpty] = React.useState(true)
  const [isDragOver, setIsDragOver] = React.useState(false)

  const springConfig = React.useMemo(() => {
    const base = velvetSprings.gentle
    if (isStatic) return { stiffness: 1000, damping: 100, mass: 0.1 }
    return {
      stiffness: base.stiffness * timeScale * timeScale,
      damping: base.damping * timeScale,
      mass: base.mass,
    }
  }, [isStatic, timeScale])

  const rawScale = useMotionValue(1)
  const scale = useSpring(rawScale, springConfig)
  const pulseTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    return () => {
      if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current)
    }
  }, [])

  const triggerClickPulse = React.useCallback(() => {
    if (isStatic) return
    rawScale.set(1.016)
    if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current)
    pulseTimerRef.current = setTimeout(() => {
      rawScale.set(1)
    }, Math.round(115 / Math.max(0.25, timeScale)))
  }, [isStatic, rawScale, timeScale])

  const requestSubmit = React.useCallback(() => {
    if (disabled) return
    formRef.current?.requestSubmit()
  }, [disabled])

  const handleDragOver = (e: React.DragEvent<HTMLFormElement>) => {
    if (onFilesAdd && !disabled && e.dataTransfer?.types.includes("Files")) {
      e.preventDefault()
      setIsDragOver(true)
    }
    onDragOver?.(e)
  }

  const handleDragLeave = (e: React.DragEvent<HTMLFormElement>) => {
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return
    setIsDragOver(false)
    onDragLeave?.(e)
  }

  const handleDrop = (e: React.DragEvent<HTMLFormElement>) => {
    setIsDragOver(false)
    if (onFilesAdd && !disabled && e.dataTransfer?.files?.length) {
      e.preventDefault()
      onFilesAdd(Array.from(e.dataTransfer.files))
    }
    onDrop?.(e)
  }

  const ctx = React.useMemo<PromptInputContextValue>(
    () => ({
      status,
      disabled,
      isEmpty,
      setIsEmpty,
      onStop,
      onFilesAdd,
      requestSubmit,
      triggerClickPulse,
      disableMotion,
    }),
    [
      status,
      disabled,
      isEmpty,
      onStop,
      onFilesAdd,
      requestSubmit,
      triggerClickPulse,
      disableMotion,
    ]
  )

  const formClassName = cn(
    "group/prompt-input relative flex w-full flex-col overflow-hidden rounded-3xl border border-border/80 bg-card/85 shadow-[0_8px_28px_-14px_rgba(0,0,0,0.12)] backdrop-blur-md transition-[border-color,box-shadow,background-color] duration-200 dark:border-border/85 dark:bg-card/80",
    isDragOver &&
      "border-primary/70 bg-primary/[0.04] ring-3 ring-primary/20",
    disabled && "opacity-65",
    className
  )

  return (
    <PromptInputContext.Provider value={ctx}>
      {isStatic ? (
        <form
          ref={formRef}
          data-slot="prompt-input"
          data-status={status}
          data-disabled={disabled ? "true" : "false"}
          data-dragging={isDragOver ? "true" : "false"}
          style={style}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={formClassName}
          {...props}
        >
          {children}
        </form>
      ) : (
        <motion.form
          ref={formRef}
          data-slot="prompt-input"
          data-status={status}
          data-disabled={disabled ? "true" : "false"}
          data-dragging={isDragOver ? "true" : "false"}
          style={{ scale, ...style }}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={formClassName}
          {...(props as React.ComponentProps<typeof motion.form>)}
        >
          {children}
        </motion.form>
      )}
    </PromptInputContext.Provider>
  )
}

function PromptInputAttachments({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const { disableMotion } = usePromptInput()
  const { disabled: globalDisabled } = useVelvetMotion()
  const isStatic = disableMotion || globalDisabled

  if (React.Children.count(children) === 0) return null

  return (
    <div
      data-slot="prompt-input-attachments"
      className={cn(
        "flex flex-wrap items-center gap-1.5 px-3 pt-3 pb-1",
        className
      )}
      {...props}
    >
      {isStatic ? (
        children
      ) : (
        <AnimatePresence mode="popLayout" initial={false}>
          {children}
        </AnimatePresence>
      )}
    </div>
  )
}

export interface PromptInputAttachmentProps extends React.ComponentProps<"div"> {
  /** Display name for the attached file or context chip */
  name: string
  /** Optional metadata such as file size or token count */
  meta?: string
  /** Optional image thumbnail URL */
  previewUrl?: string
  /** Custom leading icon */
  icon?: React.ReactNode
  /** Called when the remove button is clicked */
  onRemove?: () => void
  /** Accessible label for the remove button */
  removeLabel?: string
  disableMotion?: boolean
}

function PromptInputAttachment({
  name,
  meta,
  previewUrl,
  icon,
  onRemove,
  removeLabel = "Remove attachment",
  disableMotion: localDisableMotion = false,
  className,
  ...props
}: PromptInputAttachmentProps) {
  const { disableMotion: rootDisableMotion } = usePromptInput()
  const { disabled: globalDisabled } = useVelvetMotion()
  const velvet = useVelvetSpring("velvet")
  const layoutEnabled = useVelvetLayoutEnabled(
    localDisableMotion || rootDisableMotion
  )
  const isStatic = localDisableMotion || rootDisableMotion || globalDisabled

  const content = (
    <>
      {previewUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={previewUrl}
          alt={name}
          className="size-5 shrink-0 rounded-md object-cover"
        />
      ) : (
        <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground [&_svg]:size-3.5">
          {icon ?? <FileIcon />}
        </span>
      )}
      <span className="max-w-40 truncate text-xs font-medium text-foreground">
        {name}
      </span>
      {meta ? (
        <span className="shrink-0 text-[11px] text-muted-foreground">
          {meta}
        </span>
      ) : null}
      {onRemove ? (
        <button
          type="button"
          data-slot="prompt-input-attachment-remove"
          onClick={onRemove}
          aria-label={removeLabel}
          className="ml-0.5 inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <XIcon className="size-3" />
        </button>
      ) : null}
    </>
  )

  const baseClassName = cn(
    "inline-flex h-7 max-w-full items-center gap-1.5 rounded-xl border border-border/75 bg-background/75 pr-1.5 pl-1.5 text-xs backdrop-blur-sm",
    className
  )

  if (isStatic) {
    return (
      <div
        data-slot="prompt-input-attachment"
        className={baseClassName}
        {...props}
      >
        {content}
      </div>
    )
  }

  return (
    <motion.div
      data-slot="prompt-input-attachment"
      layout={layoutEnabled}
      initial={{ opacity: 0, scale: 0.82 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.78 }}
      transition={velvet}
      className={baseClassName}
      {...(props as React.ComponentProps<typeof motion.div>)}
    >
      {content}
    </motion.div>
  )
}

const MIRROR_STYLE_PROPS = [
  "box-sizing",
  "font-family",
  "font-size",
  "font-weight",
  "font-style",
  "letter-spacing",
  "line-height",
  "text-transform",
  "text-indent",
  "word-spacing",
  "tab-size",
  "padding-top",
  "padding-right",
  "padding-bottom",
  "padding-left",
  "border-top-width",
  "border-right-width",
  "border-bottom-width",
  "border-left-width",
] as const

interface CaretRect {
  left: number
  top: number
  height: number
}

export interface PromptInputTextareaProps extends React.ComponentProps<"textarea"> {
  /** Submit the parent PromptInput form on Enter (Shift+Enter inserts newline) */
  submitOnEnter?: boolean
  /** Maximum auto-grow height in pixels */
  maxHeight?: number
  /** Renders a smooth breathing Velvet caret instead of harsh native blinking (auto-falls back on IME / text selection) */
  breathingCaret?: boolean
}

function PromptInputTextarea({
  submitOnEnter = true,
  maxHeight = 200,
  breathingCaret = true,
  className,
  style,
  value,
  defaultValue,
  disabled: localDisabled,
  onChange,
  onKeyDown,
  onKeyUp,
  onClick,
  onSelect,
  onScroll,
  onFocus,
  onBlur,
  onPointerDown,
  onCompositionStart,
  onCompositionEnd,
  onPaste,
  placeholder = "Ask anything...",
  rows = 1,
  ...props
}: PromptInputTextareaProps) {
  const {
    disabled: rootDisabled,
    setIsEmpty,
    onFilesAdd,
    requestSubmit,
    triggerClickPulse,
    disableMotion: rootDisableMotion,
  } = usePromptInput()
  const { timeScale, disabled: globalDisabled } = useVelvetMotion()
  const caretGlide = useVelvetSpring("micro")
  const caretBreathTransition = useVelvetTransition({
    duration: 1.55,
    repeat: Infinity,
    ease: "easeInOut",
  })

  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null)
  const mirrorRef = React.useRef<HTMLDivElement | null>(null)
  const activeTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  const resolvedDisabled = localDisabled ?? rootDisabled
  const isStatic = rootDisableMotion || globalDisabled || Boolean(resolvedDisabled)

  const [isFocused, setIsFocused] = React.useState(false)
  const [isComposing, setIsComposing] = React.useState(false)
  const [hasSelection, setHasSelection] = React.useState(false)
  const [isTyping, setIsTyping] = React.useState(false)
  const [caretRect, setCaretRect] = React.useState<CaretRect | null>(null)

  const handleTapSafePulse = useTapSafeTrigger(triggerClickPulse)

  const markTyping = React.useCallback(() => {
    setIsTyping(true)
    if (activeTimerRef.current) clearTimeout(activeTimerRef.current)
    activeTimerRef.current = setTimeout(() => {
      setIsTyping(false)
    }, Math.round(380 / Math.max(0.25, timeScale)))
  }, [timeScale])

  React.useEffect(() => {
    return () => {
      if (activeTimerRef.current) clearTimeout(activeTimerRef.current)
    }
  }, [])

  const syncHeight = React.useCallback(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = "auto"
    el.style.height = `${Math.min(el.scrollHeight, maxHeight)}px`
  }, [maxHeight])

  const measureCaret = React.useCallback(() => {
    const el = textareaRef.current
    const mirror = mirrorRef.current
    if (!el || !mirror || !breathingCaret || isStatic) {
      setCaretRect(null)
      return
    }

    const start = el.selectionStart ?? 0
    const end = el.selectionEnd ?? start
    if (start !== end) {
      setHasSelection(true)
      setCaretRect(null)
      return
    }
    setHasSelection(false)

    const computed = window.getComputedStyle(el)
    for (const prop of MIRROR_STYLE_PROPS) {
      mirror.style.setProperty(prop, computed.getPropertyValue(prop))
    }
    mirror.style.width = `${el.clientWidth}px`

    const textBefore = el.value.slice(0, start)
    mirror.textContent = textBefore
    const marker = document.createElement("span")
    marker.textContent = "\u200b"
    mirror.appendChild(marker)

    const left = marker.offsetLeft - el.scrollLeft
    const top = marker.offsetTop - el.scrollTop
    const lineHeight = parseFloat(computed.lineHeight)
    const fontSize = parseFloat(computed.fontSize) || 14
    const rawHeight =
      marker.offsetHeight ||
      (Number.isFinite(lineHeight) ? lineHeight : fontSize * 1.45)
    const caretHeight = Math.max(14, Math.min(22, rawHeight * 0.86))
    const verticalOffset = Math.max(0, (rawHeight - caretHeight) / 2)

    const visibleTop = top + verticalOffset
    if (visibleTop < -2 || visibleTop + caretHeight > el.clientHeight + 4) {
      setCaretRect(null)
      return
    }

    setCaretRect({
      left: Math.max(0, left),
      top: visibleTop,
      height: caretHeight,
    })
  }, [breathingCaret, isStatic])

  React.useEffect(() => {
    syncHeight()
    const currentVal =
      value !== undefined
        ? String(value)
        : (textareaRef.current?.value ?? String(defaultValue ?? ""))
    setIsEmpty(currentVal.trim().length === 0)
    if (isFocused && !isComposing) {
      measureCaret()
    }
  }, [value, defaultValue, syncHeight, setIsEmpty, isFocused, isComposing, measureCaret])

  React.useEffect(() => {
    const el = textareaRef.current
    if (!el || !isFocused || isStatic || !breathingCaret || typeof ResizeObserver === "undefined") {
      return
    }
    const observer = new ResizeObserver(() => {
      measureCaret()
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [isFocused, isStatic, breathingCaret, measureCaret])

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setIsEmpty(e.target.value.trim().length === 0)
    syncHeight()
    markTyping()
    if (!isComposing) {
      measureCaret()
    }
    onChange?.(e)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      submitOnEnter &&
      e.key === "Enter" &&
      !e.shiftKey &&
      !e.nativeEvent.isComposing
    ) {
      e.preventDefault()
      requestSubmit()
    } else {
      markTyping()
    }
    onKeyDown?.(e)
  }

  const handleKeyUp = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!isComposing) measureCaret()
    onKeyUp?.(e)
  }

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    if (onFilesAdd && !resolvedDisabled && e.clipboardData?.files?.length) {
      const files = Array.from(e.clipboardData.files)
      if (files.length > 0) {
        onFilesAdd(files)
      }
    }
    onPaste?.(e)
  }

  const showCustomCaret =
    breathingCaret &&
    !isStatic &&
    isFocused &&
    !isComposing &&
    !hasSelection &&
    caretRect !== null

  return (
    <div
      data-slot="prompt-input-textarea-wrapper"
      className="relative w-full min-w-0"
    >
      {breathingCaret && !isStatic ? (
        <div
          ref={mirrorRef}
          aria-hidden="true"
          className="pointer-events-none invisible absolute top-0 left-0 overflow-hidden break-words whitespace-pre-wrap"
        />
      ) : null}

      <textarea
        ref={textareaRef}
        data-slot="prompt-input-textarea"
        rows={rows}
        value={value}
        defaultValue={defaultValue}
        disabled={resolvedDisabled}
        placeholder={placeholder}
        onPointerDown={(e) => {
          handleTapSafePulse(e)
          onPointerDown?.(e)
        }}
        onFocus={(e) => {
          setIsFocused(true)
          markTyping()
          requestAnimationFrame(() => measureCaret())
          onFocus?.(e)
        }}
        onBlur={(e) => {
          setIsFocused(false)
          setIsComposing(false)
          setCaretRect(null)
          onBlur?.(e)
        }}
        onClick={(e) => {
          markTyping()
          measureCaret()
          onClick?.(e)
        }}
        onSelect={(e) => {
          if (!isComposing) measureCaret()
          onSelect?.(e)
        }}
        onScroll={(e) => {
          if (isFocused && !isComposing) measureCaret()
          onScroll?.(e)
        }}
        onCompositionStart={(e) => {
          setIsComposing(true)
          onCompositionStart?.(e)
        }}
        onCompositionEnd={(e) => {
          setIsComposing(false)
          requestAnimationFrame(() => measureCaret())
          onCompositionEnd?.(e)
        }}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        onPaste={handlePaste}
        style={{ maxHeight, ...style }}
        className={cn(
          "block min-h-[44px] w-full resize-none bg-transparent px-4 pt-3.5 pb-2 text-sm leading-relaxed text-foreground outline-none placeholder:text-muted-foreground focus:outline-none focus-visible:outline-none disabled:cursor-not-allowed",
          showCustomCaret && "caret-transparent",
          className
        )}
        {...props}
      />

      {showCustomCaret && caretRect ? (
        <motion.span
          aria-hidden="true"
          data-slot="prompt-input-caret"
          initial={false}
          animate={{
            x: caretRect.left,
            y: caretRect.top,
            height: caretRect.height,
          }}
          transition={caretGlide}
          className="pointer-events-none absolute top-0 left-0 z-10 w-[2px]"
        >
          <motion.span
            key={isTyping ? "typing" : "breathing"}
            initial={false}
            animate={
              isTyping
                ? { opacity: 1, scaleY: 1 }
                : { opacity: [1, 0.2, 1], scaleY: [1.03, 0.9, 1.03] }
            }
            transition={
              isTyping ? { duration: 0.08 } : caretBreathTransition
            }
            className="block size-full rounded-full bg-primary/90 shadow-[0_0_8px_color-mix(in_oklch,var(--primary)_45%,transparent)]"
          />
        </motion.span>
      ) : null}
    </div>
  )
}

function PromptInputToolbar({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="prompt-input-toolbar"
      className={cn(
        "flex items-center justify-between gap-2 px-3 pt-1 pb-2.5",
        className
      )}
      {...props}
    />
  )
}

function PromptInputTools({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="prompt-input-tools"
      className={cn("flex min-w-0 flex-wrap items-center gap-1", className)}
      {...props}
    />
  )
}

function PromptInputButton({
  className,
  variant = "ghost",
  size = "sm",
  type = "button",
  disableMotion: localDisableMotion = false,
  ...props
}: ButtonProps) {
  const { disabled: rootDisabled, disableMotion: rootDisableMotion } =
    usePromptInput()

  return (
    <Button
      type={type}
      data-slot="prompt-input-button"
      variant={variant}
      size={size}
      disabled={props.disabled ?? rootDisabled}
      disableMotion={localDisableMotion || rootDisableMotion}
      className={cn(
        "h-8 rounded-full px-2.5 text-xs text-muted-foreground hover:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export interface PromptInputSubmitProps extends Omit<ButtonProps, "type"> {
  /** Override parent PromptInput status */
  status?: PromptInputStatus
  /** Allow clicking submit even when textarea is empty (e.g. attachments only) */
  allowEmptySubmit?: boolean
}

function PromptInputSubmit({
  status: statusOverride,
  allowEmptySubmit = false,
  className,
  variant = "default",
  size = "icon-sm",
  disabled: localDisabled,
  disableMotion: localDisableMotion = false,
  onClick,
  children,
  ...props
}: PromptInputSubmitProps) {
  const {
    status: rootStatus,
    disabled: rootDisabled,
    isEmpty,
    onStop,
    disableMotion: rootDisableMotion,
  } = usePromptInput()
  const { disabled: globalDisabled } = useVelvetMotion()
  const micro = useVelvetSpring("micro")
  const fadeTransition = useVelvetTransition({
    duration: velvetDuration.instant,
    ease: velvetEase,
  })

  const status = statusOverride ?? rootStatus
  const isBusy = status === "streaming" || status === "submitted"
  const isStatic = localDisableMotion || rootDisableMotion || globalDisabled

  const resolvedDisabled =
    localDisabled ??
    (rootDisabled || (!isBusy && !allowEmptySubmit && isEmpty))

  const handleClick: NonNullable<ButtonProps["onClick"]> = (e) => {
    if (isBusy && onStop) {
      e.preventDefault()
      onStop()
    }
    onClick?.(e)
  }

  const iconNode =
    children ??
    (status === "streaming" ? (
      <SquareIcon className="size-3.5 fill-current" />
    ) : status === "submitted" ? (
      <Spinner
        disableMotion={localDisableMotion || rootDisableMotion}
        className="size-3.5 text-current"
      />
    ) : (
      <ArrowUpIcon className="size-4" />
    ))

  return (
    <Button
      type={isBusy ? "button" : "submit"}
      data-slot="prompt-input-submit"
      data-status={status}
      variant={variant}
      size={size}
      disabled={resolvedDisabled}
      disableMotion={localDisableMotion || rootDisableMotion}
      aria-label={isBusy ? "Stop generating" : "Send message"}
      onClick={handleClick}
      className={cn("rounded-full", className)}
      {...props}
    >
      {isStatic ? (
        iconNode
      ) : (
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={status}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{
              scale: micro,
              opacity: fadeTransition,
            }}
            className="inline-flex items-center justify-center"
          >
            {iconNode}
          </motion.span>
        </AnimatePresence>
      )}
    </Button>
  )
}

export {
  PromptInput,
  PromptInputAttachment,
  PromptInputAttachments,
  PromptInputButton,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
}
