"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CopyIcon,
} from "lucide-react"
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
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
  CodeBlockWrapButton,
} from "@/components/ui/code-block"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export type MessageRole = "user" | "assistant" | "system"

interface MessageContextValue {
  from: MessageRole
  disableMotion: boolean
}

const MessageContext = React.createContext<MessageContextValue>({
  from: "assistant",
  disableMotion: false,
})

export function useMessage() {
  return React.useContext(MessageContext)
}

export type MessageEntrance = "fade" | "fly-in"

export interface MessageProps extends React.ComponentProps<"div"> {
  /** Author role controlling alignment and default content styling */
  from?: MessageRole
  /** Entrance choreography ("fly-in" launches upward from the prompt composer with Velvet bouncy rebound) */
  entrance?: MessageEntrance
  /** Disables entrance and child micro-animations */
  disableMotion?: boolean
}

function Message({
  from = "assistant",
  entrance = "fade",
  disableMotion = false,
  className,
  style,
  children,
  ...props
}: MessageProps) {
  const { disabled: globalDisabled } = useVelvetMotion()
  const gentle = useVelvetSpring("gentle")
  const bouncy = useVelvetSpring("bouncy")
  const fadeTransition = useVelvetTransition({
    duration: velvetDuration.fast,
    ease: velvetEase,
  })
  const isStatic = disableMotion || globalDisabled

  const ctx = React.useMemo<MessageContextValue>(
    () => ({ from, disableMotion }),
    [from, disableMotion]
  )

  const baseClassName = cn(
    "group/message flex w-full gap-3",
    from === "user" && "flex-row-reverse justify-start",
    from === "assistant" && "flex-row justify-start",
    from === "system" && "justify-center",
    className
  )

  const isFlyIn = entrance === "fly-in"

  return (
    <MessageContext.Provider value={ctx}>
      {isStatic ? (
        <div
          data-slot="message"
          data-from={from}
          data-entrance={entrance}
          style={style}
          className={baseClassName}
          {...props}
        >
          {children}
        </div>
      ) : (
        <motion.div
          data-slot="message"
          data-from={from}
          data-entrance={entrance}
          initial={
            isFlyIn
              ? { opacity: 0, y: 28, scale: 0.94 }
              : { opacity: 0, y: 8 }
          }
          animate={
            isFlyIn ? { opacity: 1, y: 0, scale: 1 } : { opacity: 1, y: 0 }
          }
          transition={
            isFlyIn
              ? {
                  y: bouncy,
                  scale: bouncy,
                  opacity: fadeTransition,
                }
              : {
                  y: gentle,
                  opacity: fadeTransition,
                }
          }
          style={
            isFlyIn
              ? {
                  transformOrigin:
                    from === "user"
                      ? "bottom right"
                      : from === "system"
                        ? "bottom center"
                        : "bottom left",
                  ...style,
                }
              : style
          }
          className={baseClassName}
          {...(props as React.ComponentProps<typeof motion.div>)}
        >
          {children}
        </motion.div>
      )}
    </MessageContext.Provider>
  )
}

export interface MessageAvatarProps extends React.ComponentProps<"div"> {
  /** Optional image URL */
  src?: string
  /** Alt text when rendering an image avatar */
  alt?: string
  /** Fallback initials or short label */
  fallback?: React.ReactNode
}

function MessageAvatar({
  src,
  alt = "",
  fallback,
  className,
  children,
  ...props
}: MessageAvatarProps) {
  const { from } = useMessage()

  return (
    <div
      data-slot="message-avatar"
      data-from={from}
      className={cn(
        "relative mt-0.5 flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border/80 bg-card/85 text-xs font-medium text-foreground shadow-[0_2px_10px_-4px_rgba(0,0,0,0.14)] backdrop-blur-md select-none [&_svg]:size-4",
        from === "user" && "bg-primary/10 text-primary",
        className
      )}
      {...props}
    >
      {children ? (
        children
      ) : src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} className="size-full object-cover" />
      ) : (
        <span>{fallback ?? (from === "user" ? "U" : "AI")}</span>
      )}
    </div>
  )
}

const messageContentVariants = cva(
  "relative flex min-w-0 flex-col gap-2 text-sm leading-relaxed",
  {
    variants: {
      variant: {
        flat: "text-foreground",
        contained:
          "rounded-3xl border border-border/80 bg-card/85 px-4 py-3 text-card-foreground shadow-[0_6px_20px_-14px_rgba(0,0,0,0.12)] backdrop-blur-md",
        bubble:
          "max-w-[85%] rounded-3xl bg-primary/92 px-4 py-2.5 text-primary-foreground shadow-[0_6px_20px_-12px_rgba(0,0,0,0.2)] sm:max-w-[78%]",
        subtle:
          "max-w-[85%] rounded-3xl border border-border/70 bg-muted/70 px-4 py-2.5 text-foreground backdrop-blur-md sm:max-w-[78%]",
        system:
          "max-w-lg rounded-full border border-border/70 bg-muted/55 px-3.5 py-1.5 text-center text-xs text-muted-foreground backdrop-blur-sm",
      },
    },
    defaultVariants: {
      variant: "flat",
    },
  }
)

export interface MessageContentProps
  extends React.ComponentProps<"div">,
    VariantProps<typeof messageContentVariants> {}

function MessageContent({
  variant,
  className,
  ...props
}: MessageContentProps) {
  const { from } = useMessage()
  const resolvedVariant =
    variant ??
    (from === "user" ? "bubble" : from === "system" ? "system" : "flat")

  return (
    <div
      data-slot="message-content"
      data-from={from}
      data-variant={resolvedVariant}
      className={cn(
        messageContentVariants({ variant: resolvedVariant }),
        from === "assistant" && resolvedVariant === "flat" && "flex-1",
        className
      )}
      {...props}
    />
  )
}

/* -------------------------------------------------------------------------- */
/*  Markdown Adapter Layer (Designed for `react-markdown` + `remark-gfm`)     */
/* -------------------------------------------------------------------------- */

/**
 * Extra prop injected by `react-markdown` into custom element renderers.
 * Stripped cleanly before forwarding DOM attributes.
 */
export type VelvetMarkdownElementProps<T extends keyof React.JSX.IntrinsicElements> =
  React.JSX.IntrinsicElements[T] & {
    node?: unknown
  }

/**
 * Component mapping compatible with `react-markdown`'s `components` prop.
 */
export type VelvetMarkdownComponents = Partial<{
  [K in keyof React.JSX.IntrinsicElements]: React.ComponentType<
    VelvetMarkdownElementProps<K>
  >
}> & {
  [key: string]: React.ComponentType<Record<string, unknown>> | undefined
}

/**
 * Structural contract matching `ReactMarkdown` from `react-markdown` without
 * requiring `react-markdown` as a hard dependency of Velvet UI.
 */
export interface VelvetMarkdownRendererProps {
  children: string
  components?: VelvetMarkdownComponents
  remarkPlugins?: readonly unknown[]
  rehypePlugins?: readonly unknown[]
  [key: string]: unknown
}

export type VelvetMarkdownRenderer =
  React.ComponentType<VelvetMarkdownRendererProps>

function stripMarkdownNode<T extends { node?: unknown }>(props: T): Omit<T, "node"> {
  const { node: _node, ...rest } = props
  void _node
  return rest
}

function extractTextFromChildren(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node)
  }
  if (Array.isArray(node)) {
    return node.map(extractTextFromChildren).join("")
  }
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractTextFromChildren(node.props.children)
  }
  return ""
}

/**
 * Creates a Velvet-styled `components` map ready to pass into `react-markdown`.
 * Automatically upgrades fenced code blocks into Velvet's `<CodeBlock>` with
 * language badge, line wrap toggle, and spring-animated copy button.
 *
 * Recommended setup:
 * ```sh
 * pnpm add react-markdown remark-gfm
 * ```
 * ```tsx
 * import ReactMarkdown from "react-markdown"
 * import remarkGfm from "remark-gfm"
 * import { MessageMarkdownProvider } from "@/components/ui/message"
 *
 * <MessageMarkdownProvider
 *   renderer={ReactMarkdown}
 *   remarkPlugins={[remarkGfm]}
 * >
 *   <App />
 * </MessageMarkdownProvider>
 * ```
 */
export function createVelvetMarkdownComponents(
  overrides?: VelvetMarkdownComponents
): VelvetMarkdownComponents {
  const defaults: VelvetMarkdownComponents = {
    h1: (props) => {
      const { className, ...rest } = stripMarkdownNode(props)
      return (
        <h1
          className={cn(
            "mt-5 mb-2.5 font-heading text-xl font-semibold tracking-tight text-foreground first:mt-0",
            className
          )}
          {...rest}
        />
      )
    },
    h2: (props) => {
      const { className, ...rest } = stripMarkdownNode(props)
      return (
        <h2
          className={cn(
            "mt-5 mb-2 font-heading text-lg font-semibold tracking-tight text-foreground first:mt-0",
            className
          )}
          {...rest}
        />
      )
    },
    h3: (props) => {
      const { className, ...rest } = stripMarkdownNode(props)
      return (
        <h3
          className={cn(
            "mt-4 mb-1.5 font-heading text-base font-semibold tracking-tight text-foreground first:mt-0",
            className
          )}
          {...rest}
        />
      )
    },
    h4: (props) => {
      const { className, ...rest } = stripMarkdownNode(props)
      return (
        <h4
          className={cn(
            "mt-3.5 mb-1 font-heading text-sm font-semibold text-foreground first:mt-0",
            className
          )}
          {...rest}
        />
      )
    },
    p: (props) => {
      const { className, ...rest } = stripMarkdownNode(props)
      return (
        <p
          className={cn("my-2.5 leading-7 first:mt-0 last:mb-0", className)}
          {...rest}
        />
      )
    },
    ul: (props) => {
      const { className, ...rest } = stripMarkdownNode(props)
      return (
        <ul
          className={cn(
            "my-2.5 ml-5 list-disc space-y-1.5 first:mt-0 last:mb-0 [&>li]:pl-0.5",
            className
          )}
          {...rest}
        />
      )
    },
    ol: (props) => {
      const { className, ...rest } = stripMarkdownNode(props)
      return (
        <ol
          className={cn(
            "my-2.5 ml-5 list-decimal space-y-1.5 first:mt-0 last:mb-0 [&>li]:pl-0.5",
            className
          )}
          {...rest}
        />
      )
    },
    li: (props) => {
      const { className, ...rest } = stripMarkdownNode(props)
      return <li className={cn("leading-7", className)} {...rest} />
    },
    a: (props) => {
      const { className, href, target, rel, ...rest } = stripMarkdownNode(props)
      const isExternal =
        typeof href === "string" && /^https?:\/\//i.test(href)
      return (
        <a
          href={href}
          target={target ?? (isExternal ? "_blank" : undefined)}
          rel={rel ?? (isExternal ? "noreferrer noopener" : undefined)}
          className={cn(
            "font-medium text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary",
            className
          )}
          {...rest}
        />
      )
    },
    blockquote: (props) => {
      const { className, ...rest } = stripMarkdownNode(props)
      return (
        <blockquote
          className={cn(
            "my-3 rounded-r-xl border-l-2 border-primary/50 bg-muted/40 py-2 pr-3.5 pl-4 text-muted-foreground italic first:mt-0 last:mb-0",
            className
          )}
          {...rest}
        />
      )
    },
    hr: (props) => {
      const { className, ...rest } = stripMarkdownNode(props)
      return (
        <hr className={cn("my-5 border-border/75", className)} {...rest} />
      )
    },
    strong: (props) => {
      const { className, ...rest } = stripMarkdownNode(props)
      return (
        <strong
          className={cn("font-semibold text-foreground", className)}
          {...rest}
        />
      )
    },
    table: (props) => {
      const { className, ...rest } = stripMarkdownNode(props)
      return (
        <div className="my-3 w-full overflow-x-auto rounded-2xl border border-border/80 bg-card/60 first:mt-0 last:mb-0">
          <table
            className={cn("w-full border-collapse text-left text-xs", className)}
            {...rest}
          />
        </div>
      )
    },
    thead: (props) => {
      const { className, ...rest } = stripMarkdownNode(props)
      return (
        <thead
          className={cn(
            "border-b border-border/70 bg-muted/50 text-muted-foreground",
            className
          )}
          {...rest}
        />
      )
    },
    tr: (props) => {
      const { className, ...rest } = stripMarkdownNode(props)
      return (
        <tr
          className={cn(
            "border-b border-border/50 last:border-b-0",
            className
          )}
          {...rest}
        />
      )
    },
    th: (props) => {
      const { className, ...rest } = stripMarkdownNode(props)
      return (
        <th
          className={cn("px-3 py-2 font-medium text-foreground", className)}
          {...rest}
        />
      )
    },
    td: (props) => {
      const { className, ...rest } = stripMarkdownNode(props)
      return (
        <td
          className={cn("px-3 py-2 align-top text-foreground/90", className)}
          {...rest}
        />
      )
    },
    code: (props) => {
      const { className, children, ...rest } = stripMarkdownNode(props)
      const isFencedBlock =
        typeof className === "string" && /\blanguage-/.test(className)
      if (isFencedBlock) {
        return (
          <code className={cn("font-mono text-[13px]", className)} {...rest}>
            {children}
          </code>
        )
      }
      return (
        <code
          className={cn(
            "rounded-md border border-border/60 bg-muted/75 px-1.5 py-0.5 font-mono text-[0.85em] text-foreground",
            className
          )}
          {...rest}
        >
          {children}
        </code>
      )
    },
    pre: (props) => {
      const { children } = stripMarkdownNode(props)
      const childArray = React.Children.toArray(children)
      const codeChild = childArray.find((child) =>
        React.isValidElement(child)
      ) as React.ReactElement<{
        className?: string
        children?: React.ReactNode
      }> | undefined

      const langMatch = codeChild?.props.className?.match(/language-([\w-]+)/)
      const language = langMatch?.[1]
      const rawCode = extractTextFromChildren(
        codeChild ? codeChild.props.children : children
      ).replace(/\n$/, "")

      return (
        <CodeBlock code={rawCode} language={language} className="my-3 first:mt-0 last:mb-0">
          <CodeBlockHeader>
            <CodeBlockTitle />
            <CodeBlockActions>
              <CodeBlockWrapButton />
              <CodeBlockCopyButton />
            </CodeBlockActions>
          </CodeBlockHeader>
          <CodeBlockContent />
        </CodeBlock>
      )
    },
    img: (props) => {
      const { className, alt, ...rest } = stripMarkdownNode(props)
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          alt={alt ?? ""}
          className={cn(
            "my-3 max-h-96 max-w-full rounded-2xl border border-border/75 object-contain",
            className
          )}
          {...rest}
        />
      )
    },
  }

  return overrides ? { ...defaults, ...overrides } : defaults
}

export const velvetMarkdownComponents: VelvetMarkdownComponents =
  createVelvetMarkdownComponents()

export interface MessageMarkdownProviderProps {
  /**
   * Recommended: pass `ReactMarkdown` from `react-markdown`.
   * Once provided here, every nested `<MessageMarkdown>` automatically renders
   * full Markdown with Velvet typography and `<CodeBlock>` upgrades.
   */
  renderer?: VelvetMarkdownRenderer
  /** Optional remark plugins (e.g. `[remarkGfm]`) forwarded to `renderer` */
  remarkPlugins?: readonly unknown[]
  /** Optional rehype plugins forwarded to `renderer` */
  rehypePlugins?: readonly unknown[]
  /** Custom Markdown component overrides merged with `velvetMarkdownComponents` */
  components?: VelvetMarkdownComponents
  /** Extra props forwarded to `renderer` */
  rendererProps?: Record<string, unknown>
  children: React.ReactNode
}

type MessageMarkdownContextValue = Omit<MessageMarkdownProviderProps, "children">

const MessageMarkdownContext = React.createContext<MessageMarkdownContextValue>(
  {}
)

function MessageMarkdownProvider({
  renderer,
  remarkPlugins,
  rehypePlugins,
  components,
  rendererProps,
  children,
}: MessageMarkdownProviderProps) {
  const ctx = React.useMemo<MessageMarkdownContextValue>(
    () => ({
      renderer,
      remarkPlugins,
      rehypePlugins,
      components,
      rendererProps,
    }),
    [renderer, remarkPlugins, rehypePlugins, components, rendererProps]
  )

  return (
    <MessageMarkdownContext.Provider value={ctx}>
      {children}
    </MessageMarkdownContext.Provider>
  )
}

export interface MessageMarkdownProps
  extends Omit<React.ComponentProps<"div">, "children"> {
  /** Raw Markdown (or streaming text) string */
  children: string
  /**
   * Optional per-instance renderer (e.g. `ReactMarkdown` from `react-markdown`).
   * Overrides any renderer configured via `<MessageMarkdownProvider>`.
   */
  renderer?: VelvetMarkdownRenderer
  /** Optional remark plugins (e.g. `[remarkGfm]`) */
  remarkPlugins?: readonly unknown[]
  /** Optional rehype plugins */
  rehypePlugins?: readonly unknown[]
  /** Custom Markdown element overrides merged on top of `velvetMarkdownComponents` */
  components?: VelvetMarkdownComponents
  /** Additional props passed straight through to `renderer` */
  rendererProps?: Record<string, unknown>
  /** Indicates active token streaming (shows optional trailing cursor) */
  isStreaming?: boolean
  /** Displays a subtle animated caret while `isStreaming` is true */
  showCursor?: boolean
  disableMotion?: boolean
}

/**
 * Velvet UI Markdown adapter for AI responses.
 *
 * - **Recommended**: install `react-markdown` (and optionally `remark-gfm`) and
 *   pass `renderer={ReactMarkdown}` directly or once via `<MessageMarkdownProvider>`.
 * - **Zero-dependency fallback**: without a renderer, gracefully displays
 *   paragraph-formatted plain text so components remain usable immediately.
 */
function MessageMarkdown({
  children,
  renderer: localRenderer,
  remarkPlugins: localRemarkPlugins,
  rehypePlugins: localRehypePlugins,
  components: localComponents,
  rendererProps: localRendererProps,
  isStreaming = false,
  showCursor = true,
  disableMotion: localDisableMotion = false,
  className,
  ...props
}: MessageMarkdownProps) {
  const ctx = React.useContext(MessageMarkdownContext)
  const { disableMotion: messageDisableMotion } = useMessage()
  const { disabled: globalDisabled } = useVelvetMotion()
  const cursorTransition = useVelvetTransition({
    duration: 0.9,
    repeat: Infinity,
    repeatType: "reverse",
    ease: "easeInOut",
  })

  const Renderer = localRenderer ?? ctx.renderer
  const remarkPlugins = localRemarkPlugins ?? ctx.remarkPlugins
  const rehypePlugins = localRehypePlugins ?? ctx.rehypePlugins
  const isStatic = localDisableMotion || messageDisableMotion || globalDisabled

  const mergedComponents = React.useMemo<VelvetMarkdownComponents>(() => {
    if (!ctx.components && !localComponents) {
      return velvetMarkdownComponents
    }
    return createVelvetMarkdownComponents({
      ...ctx.components,
      ...localComponents,
    })
  }, [ctx.components, localComponents])

  const mergedRendererProps = React.useMemo(
    () => ({
      ...ctx.rendererProps,
      ...localRendererProps,
    }),
    [ctx.rendererProps, localRendererProps]
  )

  const fallbackParagraphs = React.useMemo(() => {
    if (Renderer) return []
    return children.split(/\n{2,}/)
  }, [Renderer, children])

  return (
    <div
      data-slot="message-markdown"
      data-renderer={Renderer ? "custom" : "fallback"}
      data-streaming={isStreaming ? "true" : "false"}
      className={cn("min-w-0 break-words text-sm leading-7", className)}
      {...props}
    >
      {Renderer ? (
        <Renderer
          components={mergedComponents}
          remarkPlugins={remarkPlugins}
          rehypePlugins={rehypePlugins}
          {...mergedRendererProps}
        >
          {children}
        </Renderer>
      ) : (
        fallbackParagraphs.map((paragraph, index) => (
          <p
            key={index}
            className="my-2.5 whitespace-pre-wrap first:mt-0 last:mb-0"
          >
            {paragraph}
          </p>
        ))
      )}

      {isStreaming && showCursor ? (
        isStatic ? (
          <span
            aria-hidden="true"
            data-slot="message-streaming-cursor"
            className="ml-1 inline-block h-3.5 w-1.5 translate-y-[2px] rounded-full bg-foreground/65"
          />
        ) : (
          <motion.span
            aria-hidden="true"
            data-slot="message-streaming-cursor"
            initial={{ opacity: 0.25 }}
            animate={{ opacity: 0.9 }}
            transition={cursorTransition}
            className="ml-1 inline-block h-3.5 w-1.5 translate-y-[2px] rounded-full bg-foreground/70"
          />
        )
      ) : null}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  Message Actions & Copy Button                                             */
/* -------------------------------------------------------------------------- */

export interface MessageActionsProps extends React.ComponentProps<"div"> {
  /** Only reveal actions on hover/focus-within of the parent Message */
  revealOnHover?: boolean
}

function MessageActions({
  revealOnHover = false,
  className,
  ...props
}: MessageActionsProps) {
  const { from } = useMessage()

  return (
    <div
      data-slot="message-actions"
      data-from={from}
      className={cn(
        "flex items-center gap-0.5 pt-1 text-muted-foreground",
        from === "user" && "justify-end",
        revealOnHover &&
          "opacity-0 transition-opacity duration-200 group-focus-within/message:opacity-100 group-hover/message:opacity-100",
        className
      )}
      {...props}
    />
  )
}

export interface MessageActionProps extends ButtonProps {
  /** Optional tooltip text displayed on hover */
  tooltip?: React.ReactNode
  /** Accessible label (defaults to tooltip when string) */
  label?: string
}

function MessageAction({
  tooltip,
  label,
  variant = "ghost",
  size = "icon-xs",
  className,
  disableMotion: localDisableMotion = false,
  type = "button",
  ...props
}: MessageActionProps) {
  const { disableMotion: rootDisableMotion } = useMessage()
  const ariaLabel =
    props["aria-label"] ??
    label ??
    (typeof tooltip === "string" ? tooltip : undefined)

  const button = (
    <Button
      type={type}
      data-slot="message-action"
      variant={variant}
      size={size}
      disableMotion={localDisableMotion || rootDisableMotion}
      aria-label={ariaLabel}
      className={cn(
        "size-7 rounded-xl text-muted-foreground hover:text-foreground",
        className
      )}
      {...props}
    />
  )

  if (!tooltip) return button

  return (
    <Tooltip>
      <TooltipTrigger render={button} />
      <TooltipContent side="bottom">{tooltip}</TooltipContent>
    </Tooltip>
  )
}

export interface MessageCopyButtonProps
  extends Omit<MessageActionProps, "onClick" | "children"> {
  /** Text written to clipboard */
  value: string
  /** Duration in ms to show the copied checkmark */
  copiedDuration?: number
  onCopied?: (value: string) => void
}

function MessageCopyButton({
  value,
  copiedDuration = 1800,
  onCopied,
  tooltip = "Copy",
  disableMotion: localDisableMotion = false,
  ...props
}: MessageCopyButtonProps) {
  const { disableMotion: rootDisableMotion } = useMessage()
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

  const handleCopy = React.useCallback(async () => {
    if (!value) return
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      onCopied?.(value)
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => setCopied(false), copiedDuration)
    } catch {
      // Clipboard API unavailable
    }
  }, [value, onCopied, copiedDuration])

  return (
    <MessageAction
      tooltip={copied ? "Copied" : tooltip}
      disableMotion={localDisableMotion || rootDisableMotion}
      onClick={handleCopy}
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
    </MessageAction>
  )
}

/* -------------------------------------------------------------------------- */
/*  Message Branch Switcher (e.g. regenerated response history: < 2 / 3 >)    */
/* -------------------------------------------------------------------------- */

interface MessageBranchContextValue {
  branch: number
  total: number
  direction: number
  canPrev: boolean
  canNext: boolean
  prev: () => void
  next: () => void
  disableMotion: boolean
}

const MessageBranchContext = React.createContext<MessageBranchContextValue>({
  branch: 0,
  total: 1,
  direction: 1,
  canPrev: false,
  canNext: false,
  prev: () => {},
  next: () => {},
  disableMotion: false,
})

export interface MessageBranchProps extends React.ComponentProps<"div"> {
  /** Zero-based controlled branch index */
  branch?: number
  /** Zero-based initial branch index */
  defaultBranch?: number
  /** Total number of available branches */
  total: number
  /** Callback when branch index changes */
  onBranchChange?: (index: number) => void
  disableMotion?: boolean
}

function MessageBranch({
  branch: controlledBranch,
  defaultBranch = 0,
  total,
  onBranchChange,
  disableMotion: localDisableMotion = false,
  className,
  ...props
}: MessageBranchProps) {
  const { disableMotion: rootDisableMotion } = useMessage()
  const [uncontrolledBranch, setUncontrolledBranch] =
    React.useState(defaultBranch)
  const [direction, setDirection] = React.useState(1)

  const isControlled = controlledBranch !== undefined
  const safeTotal = Math.max(1, total)
  const rawBranch = isControlled ? controlledBranch : uncontrolledBranch
  const current = Math.min(safeTotal - 1, Math.max(0, rawBranch))

  const goTo = React.useCallback(
    (nextIndex: number) => {
      const clamped = Math.min(safeTotal - 1, Math.max(0, nextIndex))
      if (clamped === current) return
      setDirection(clamped > current ? 1 : -1)
      if (!isControlled) setUncontrolledBranch(clamped)
      onBranchChange?.(clamped)
    },
    [safeTotal, current, isControlled, onBranchChange]
  )

  const ctx = React.useMemo<MessageBranchContextValue>(
    () => ({
      branch: current,
      total: safeTotal,
      direction,
      canPrev: current > 0,
      canNext: current < safeTotal - 1,
      prev: () => goTo(current - 1),
      next: () => goTo(current + 1),
      disableMotion: localDisableMotion || rootDisableMotion,
    }),
    [
      current,
      safeTotal,
      direction,
      goTo,
      localDisableMotion,
      rootDisableMotion,
    ]
  )

  return (
    <MessageBranchContext.Provider value={ctx}>
      <div
        data-slot="message-branch"
        className={cn("inline-flex items-center gap-0.5", className)}
        {...props}
      />
    </MessageBranchContext.Provider>
  )
}

function MessageBranchNav({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const { total } = React.useContext(MessageBranchContext)
  if (total <= 1) return null

  return (
    <div
      data-slot="message-branch-nav"
      className={cn("inline-flex items-center gap-0.5", className)}
      {...props}
    />
  )
}

function MessageBranchPrevious({
  className,
  variant = "ghost",
  size = "icon-xs",
  ...props
}: Omit<ButtonProps, "onClick">) {
  const { canPrev, prev, disableMotion } =
    React.useContext(MessageBranchContext)

  return (
    <Button
      type="button"
      data-slot="message-branch-previous"
      variant={variant}
      size={size}
      disabled={!canPrev || props.disabled}
      disableMotion={disableMotion}
      aria-label="Previous version"
      onClick={prev}
      className={cn(
        "size-6 rounded-lg text-muted-foreground hover:text-foreground",
        className
      )}
      {...props}
    >
      <ChevronLeftIcon className="size-3.5" />
    </Button>
  )
}

function MessageBranchNext({
  className,
  variant = "ghost",
  size = "icon-xs",
  ...props
}: Omit<ButtonProps, "onClick">) {
  const { canNext, next, disableMotion } =
    React.useContext(MessageBranchContext)

  return (
    <Button
      type="button"
      data-slot="message-branch-next"
      variant={variant}
      size={size}
      disabled={!canNext || props.disabled}
      disableMotion={disableMotion}
      aria-label="Next version"
      onClick={next}
      className={cn(
        "size-6 rounded-lg text-muted-foreground hover:text-foreground",
        className
      )}
      {...props}
    >
      <ChevronRightIcon className="size-3.5" />
    </Button>
  )
}

function MessageBranchCounter({
  className,
  ...props
}: React.ComponentProps<"span">) {
  const { branch, total, direction, disableMotion } =
    React.useContext(MessageBranchContext)
  const { disabled: globalDisabled } = useVelvetMotion()
  const micro = useVelvetSpring("micro")
  const isStatic = disableMotion || globalDisabled

  return (
    <span
      data-slot="message-branch-counter"
      className={cn(
        "inline-flex min-w-8 items-center justify-center gap-0.5 overflow-hidden text-[11.5px] font-medium text-muted-foreground tabular-nums select-none",
        className
      )}
      {...props}
    >
      {isStatic ? (
        <span>{branch + 1}</span>
      ) : (
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={branch}
            initial={{ opacity: 0, y: direction * 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: direction * -6 }}
            transition={micro}
            className="inline-block"
          >
            {branch + 1}
          </motion.span>
        </AnimatePresence>
      )}
      <span className="opacity-55">/</span>
      <span>{total}</span>
    </span>
  )
}

export {
  Message,
  MessageAction,
  MessageActions,
  MessageAvatar,
  MessageBranch,
  MessageBranchCounter,
  MessageBranchNav,
  MessageBranchNext,
  MessageBranchPrevious,
  MessageContent,
  MessageCopyButton,
  MessageMarkdown,
  MessageMarkdownProvider,
  messageContentVariants,
}
