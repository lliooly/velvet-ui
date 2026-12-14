"use client"

import * as React from "react"
import { ArrowDownIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import {
  useVelvetMotion,
  useVelvetSpring,
  useVelvetTransition,
  velvetDuration,
  velvetEase,
} from "@/lib/motion"
import { cn } from "@/lib/utils"
import { Button, type ButtonProps } from "@/components/ui/button"
import { ProgressiveBlur } from "@/components/ui/progressive-blur"

export type ConversationBlurMode = false | "top" | "bottom" | "both"

interface ConversationContextValue {
  scrollRef: React.RefObject<HTMLDivElement | null>
  contentRef: React.RefObject<HTMLDivElement | null>
  isAtBottom: boolean
  scrollToBottom: (behavior?: ScrollBehavior) => void
  disableMotion: boolean
}

const ConversationContext = React.createContext<ConversationContextValue>({
  scrollRef: { current: null },
  contentRef: { current: null },
  isAtBottom: true,
  scrollToBottom: () => {},
  disableMotion: false,
})

export function useConversation() {
  return React.useContext(ConversationContext)
}

export interface ConversationProps extends React.ComponentProps<"div"> {
  /** Automatically stick to the bottom as streaming messages grow while user is at bottom */
  autoScroll?: boolean
  /** Pixel tolerance from bottom considered "at bottom" */
  threshold?: number
  /** Renders subtle ProgressiveBlur edge masks on the scroll viewport */
  progressiveBlur?: ConversationBlurMode
  /** Disables Velvet spring animations inside the conversation shell */
  disableMotion?: boolean
}

function Conversation({
  autoScroll = true,
  threshold = 48,
  progressiveBlur = "both",
  disableMotion = false,
  className,
  children,
  ...props
}: ConversationProps) {
  const scrollRef = React.useRef<HTMLDivElement | null>(null)
  const contentRef = React.useRef<HTMLDivElement | null>(null)
  const isAtBottomRef = React.useRef(true)
  const [isAtBottom, setIsAtBottom] = React.useState(true)

  const checkIsAtBottom = React.useCallback(() => {
    const el = scrollRef.current
    if (!el) return true
    const distance = el.scrollHeight - el.scrollTop - el.clientHeight
    return distance <= threshold
  }, [threshold])

  const scrollToBottom = React.useCallback((behavior: ScrollBehavior = "smooth") => {
    const el = scrollRef.current
    if (!el) return
    isAtBottomRef.current = true
    setIsAtBottom(true)
    el.scrollTo({
      top: el.scrollHeight,
      behavior,
    })
  }, [])

  React.useEffect(() => {
    const el = scrollRef.current
    if (!el) return

    const handleScroll = () => {
      const next = checkIsAtBottom()
      if (next !== isAtBottomRef.current) {
        isAtBottomRef.current = next
        setIsAtBottom(next)
      }
    }

    handleScroll()
    el.addEventListener("scroll", handleScroll, { passive: true })
    return () => el.removeEventListener("scroll", handleScroll)
  }, [checkIsAtBottom])

  React.useEffect(() => {
    if (!autoScroll) return
    const contentEl = contentRef.current
    const scrollEl = scrollRef.current
    if (!contentEl || !scrollEl || typeof ResizeObserver === "undefined") {
      return
    }

    const observer = new ResizeObserver(() => {
      if (isAtBottomRef.current) {
        scrollEl.scrollTop = scrollEl.scrollHeight
      } else {
        const next = checkIsAtBottom()
        if (next !== isAtBottomRef.current) {
          isAtBottomRef.current = next
          setIsAtBottom(next)
        }
      }
    })

    observer.observe(contentEl)
    return () => observer.disconnect()
  }, [autoScroll, checkIsAtBottom])

  const ctx = React.useMemo<ConversationContextValue>(
    () => ({
      scrollRef,
      contentRef,
      isAtBottom,
      scrollToBottom,
      disableMotion,
    }),
    [isAtBottom, scrollToBottom, disableMotion]
  )

  const showTopBlur = progressiveBlur === "top" || progressiveBlur === "both"
  const showBottomBlur =
    progressiveBlur === "bottom" || progressiveBlur === "both"

  return (
    <ConversationContext.Provider value={ctx}>
      <div
        data-slot="conversation"
        role="log"
        aria-live="polite"
        className={cn(
          "relative flex min-h-0 w-full flex-col overflow-hidden",
          className
        )}
        {...props}
      >
        {showTopBlur ? (
          <ProgressiveBlur
            direction="top"
            blur={12}
            layers={4}
            className="z-10 h-10"
          />
        ) : null}

        {children}

        {showBottomBlur ? (
          <ProgressiveBlur
            direction="bottom"
            blur={12}
            layers={4}
            className="z-10 h-10"
          />
        ) : null}
      </div>
    </ConversationContext.Provider>
  )
}

export interface ConversationContentProps extends React.ComponentProps<"div"> {
  /** Extra classes applied to the inner message stack container */
  contentClassName?: string
}

function ConversationContent({
  className,
  contentClassName,
  children,
  ...props
}: ConversationContentProps) {
  const { scrollRef, contentRef } = useConversation()

  return (
    <div
      ref={scrollRef}
      data-slot="conversation-content"
      className={cn(
        "relative flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-y-contain scroll-smooth",
        className
      )}
      {...props}
    >
      <div
        ref={contentRef}
        data-slot="conversation-stack"
        className={cn(
          "mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 py-6",
          contentClassName
        )}
      >
        {children}
      </div>
    </div>
  )
}

export interface ConversationEmptyStateProps
  extends Omit<React.ComponentProps<"div">, "title"> {
  icon?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  disableMotion?: boolean
}

function ConversationEmptyState({
  icon,
  title,
  description,
  disableMotion: localDisableMotion = false,
  className,
  children,
  ...props
}: ConversationEmptyStateProps) {
  const { disableMotion: rootDisableMotion } = useConversation()
  const { disabled: globalDisabled } = useVelvetMotion()
  const gentle = useVelvetSpring("gentle")
  const fadeTransition = useVelvetTransition({
    duration: velvetDuration.normal,
    ease: velvetEase,
  })
  const isStatic = localDisableMotion || rootDisableMotion || globalDisabled

  const inner = (
    <>
      {icon ? (
        <div
          data-slot="conversation-empty-icon"
          className="flex size-12 items-center justify-center rounded-2xl border border-border/75 bg-card/85 text-foreground shadow-[0_6px_20px_-10px_rgba(0,0,0,0.14)] backdrop-blur-md [&_svg]:size-5"
        >
          {icon}
        </div>
      ) : null}

      {title || description ? (
        <div className="flex max-w-md flex-col gap-1.5">
          {title ? (
            <h3 className="font-heading text-lg font-semibold tracking-tight text-foreground">
              {title}
            </h3>
          ) : null}
          {description ? (
            <p className="text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
      ) : null}

      {children ? (
        <div className="mt-2 flex w-full max-w-xl flex-col items-center">
          {children}
        </div>
      ) : null}
    </>
  )

  const baseClassName = cn(
    "flex flex-1 flex-col items-center justify-center gap-4 px-4 py-12 text-center",
    className
  )

  if (isStatic) {
    return (
      <div
        data-slot="conversation-empty-state"
        className={baseClassName}
        {...props}
      >
        {inner}
      </div>
    )
  }

  return (
    <motion.div
      data-slot="conversation-empty-state"
      initial={{ opacity: 0, y: 10, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        y: gentle,
        scale: gentle,
        opacity: fadeTransition,
      }}
      className={baseClassName}
      {...(props as React.ComponentProps<typeof motion.div>)}
    >
      {inner}
    </motion.div>
  )
}

export interface ConversationScrollButtonProps
  extends Omit<ButtonProps, "onClick"> {
  /** Scroll behavior when clicking the button */
  scrollBehavior?: ScrollBehavior
  /** Extra classes for the outer floating positioning wrapper (e.g. "bottom-32" above a floating composer) */
  wrapperClassName?: string
}

function ConversationScrollButton({
  scrollBehavior = "smooth",
  wrapperClassName,
  className,
  variant = "ghost",
  size = "icon-sm",
  disableMotion: localDisableMotion = false,
  children,
  ...props
}: ConversationScrollButtonProps) {
  const {
    isAtBottom,
    scrollToBottom,
    disableMotion: rootDisableMotion,
  } = useConversation()
  const { disabled: globalDisabled } = useVelvetMotion()
  const bouncy = useVelvetSpring("bouncy")
  const fadeTransition = useVelvetTransition({
    duration: velvetDuration.fast,
    ease: velvetEase,
  })
  const isStatic = localDisableMotion || rootDisableMotion || globalDisabled

  if (isStatic) {
    if (isAtBottom) return null
    return (
      <div
        className={cn(
          "pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center",
          wrapperClassName
        )}
      >
        <Button
          type="button"
          data-slot="conversation-scroll-button"
          variant={variant}
          size={size}
          disableMotion
          aria-label="Scroll to bottom"
          onClick={() => scrollToBottom(scrollBehavior)}
          className={cn(
            "pointer-events-auto rounded-full border-0 bg-popover/60 text-foreground shadow-[0_8px_24px_-6px_rgba(0,0,0,0.24)] backdrop-blur-xl backdrop-saturate-150 hover:bg-popover/80 dark:bg-popover/50 dark:shadow-[0_10px_28px_-6px_rgba(0,0,0,0.55)] dark:hover:bg-popover/72",
            className
          )}
          {...props}
        >
          {children ?? <ArrowDownIcon className="size-4" />}
        </Button>
      </div>
    )
  }

  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center",
        wrapperClassName
      )}
    >
      <AnimatePresence initial={false}>
        {!isAtBottom ? (
          <motion.div
            key="scroll-to-bottom"
            initial={{ opacity: 0, y: 10, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.85 }}
            transition={{
              y: bouncy,
              scale: bouncy,
              opacity: fadeTransition,
            }}
            className="pointer-events-auto"
          >
            <Button
              type="button"
              data-slot="conversation-scroll-button"
              variant={variant}
              size={size}
              disableMotion={localDisableMotion || rootDisableMotion}
              aria-label="Scroll to bottom"
              onClick={() => scrollToBottom(scrollBehavior)}
              className={cn(
                "rounded-full border-0 bg-popover/60 text-foreground shadow-[0_8px_24px_-6px_rgba(0,0,0,0.24)] backdrop-blur-xl backdrop-saturate-150 hover:bg-popover/80 dark:bg-popover/50 dark:shadow-[0_10px_28px_-6px_rgba(0,0,0,0.55)] dark:hover:bg-popover/72",
                className
              )}
              {...props}
            >
              {children ?? <ArrowDownIcon className="size-4" />}
            </Button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

export {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
}
