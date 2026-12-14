"use client"

import * as React from "react"
import {
  ArrowUpRightIcon,
  BookOpenIcon,
  ChevronDownIcon,
  GlobeIcon,
} from "lucide-react"
import { motion } from "motion/react"

import {
  useLiquidInteraction,
  VelvetSpringCollapse,
} from "@/lib/motion"
import { cn } from "@/lib/utils"
import { Collapsible, CollapsibleTrigger } from "@/components/ui/collapsible"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card"

function extractDomain(url?: string): string | undefined {
  if (!url) return undefined
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}

/* -------------------------------------------------------------------------- */
/*  InlineCitation (Hoverable [1] / domain pill inside AI prose)              */
/* -------------------------------------------------------------------------- */

export interface InlineCitationProps {
  /** Numeric index or concise badge text (e.g. 1 or "docs") */
  label: React.ReactNode
  /** Source page title displayed inside the hover preview */
  title: React.ReactNode
  /** Source URL */
  href?: string
  /** Optional domain override (derived automatically from href) */
  domain?: string
  /** Optional short quoted excerpt from the source */
  excerpt?: React.ReactNode
  /** Optional favicon URL */
  favicon?: string
  /** Extra classes for the inline citation pill */
  className?: string
  disableMotion?: boolean
}

function InlineCitation({
  label,
  title,
  href,
  domain,
  excerpt,
  favicon,
  className,
  disableMotion = false,
}: InlineCitationProps) {
  const resolvedDomain = domain ?? extractDomain(href)

  const triggerPill = href ? (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      data-slot="inline-citation"
      className={cn(
        "mx-0.5 inline-flex h-[1.15rem] min-w-[1.15rem] translate-y-[-1px] items-center justify-center rounded-full border border-border/80 bg-muted/75 px-1.5 align-baseline font-mono text-[10.5px] font-medium text-muted-foreground no-underline transition-colors hover:border-border hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
        className
      )}
    >
      {label}
    </a>
  ) : (
    <button
      type="button"
      data-slot="inline-citation"
      className={cn(
        "mx-0.5 inline-flex h-[1.15rem] min-w-[1.15rem] translate-y-[-1px] cursor-pointer items-center justify-center rounded-full border border-border/80 bg-muted/75 px-1.5 align-baseline font-mono text-[10.5px] font-medium text-muted-foreground transition-colors hover:border-border hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
        className
      )}
    >
      {label}
    </button>
  )

  return (
    <HoverCard>
      <HoverCardTrigger render={triggerPill} />
      <HoverCardContent
        side="top"
        sideOffset={8}
        disableMotion={disableMotion}
        className="w-72 rounded-2xl p-3"
      >
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
            {favicon ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={favicon}
                alt=""
                className="size-3.5 shrink-0 rounded-sm object-contain"
              />
            ) : (
              <GlobeIcon className="size-3.5 shrink-0 opacity-75" />
            )}
            <span className="truncate font-mono">
              {resolvedDomain ?? "Source"}
            </span>
          </div>

          <div className="line-clamp-2 text-xs leading-snug font-semibold text-foreground">
            {title}
          </div>

          {excerpt ? (
            <p className="line-clamp-3 text-xs leading-relaxed text-muted-foreground">
              {excerpt}
            </p>
          ) : null}

          {href ? (
            <a
              href={href}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex w-fit items-center gap-1 text-[11.5px] font-medium text-primary hover:underline"
            >
              <span>Open source</span>
              <ArrowUpRightIcon className="size-3" />
            </a>
          ) : null}
        </div>
      </HoverCardContent>
    </HoverCard>
  )
}

/* -------------------------------------------------------------------------- */
/*  Sources (Collapsible reference list beneath AI responses)                 */
/* -------------------------------------------------------------------------- */

interface SourcesContextValue {
  open: boolean
  disableMotion: boolean
}

const SourcesContext = React.createContext<SourcesContextValue>({
  open: false,
  disableMotion: false,
})

export interface SourcesProps extends React.ComponentProps<"div"> {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  disableMotion?: boolean
}

function Sources({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  disableMotion = false,
  className,
  children,
  ...props
}: SourcesProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const isControlled = controlledOpen !== undefined
  const resolvedOpen = isControlled ? controlledOpen : uncontrolledOpen

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (!isControlled) setUncontrolledOpen(nextOpen)
      onOpenChange?.(nextOpen)
    },
    [isControlled, onOpenChange]
  )

  const ctx = React.useMemo<SourcesContextValue>(
    () => ({ open: resolvedOpen, disableMotion }),
    [resolvedOpen, disableMotion]
  )

  return (
    <SourcesContext.Provider value={ctx}>
      <div
        data-slot="sources"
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
    </SourcesContext.Provider>
  )
}

export interface SourcesTriggerProps
  extends React.ComponentProps<typeof CollapsibleTrigger> {
  /** Number of sources referenced (used for default label) */
  count?: number
  /** Optional favicon URLs rendered as a compact overlapping stack */
  favicons?: string[]
  icon?: React.ReactNode
}

function SourcesTrigger({
  count,
  favicons,
  icon,
  className,
  children,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  ...props
}: SourcesTriggerProps) {
  const { open, disableMotion } = React.useContext(SourcesContext)
  const visibleFavicons = favicons?.slice(0, 3)

  const liquid = useLiquidInteraction({
    disabled: disableMotion,
    pressScale: 1.03,
    maxDrag: 5,
    dragFactor: 0.14,
    sheenSize: 120,
    sheenOpacity: 0.18,
  })

  const motionRender = React.useMemo(() => {
    if (props.render) return props.render
    if (liquid.isStatic) return undefined
    return <motion.button style={liquid.motionStyle} />
  }, [props.render, liquid.isStatic, liquid.motionStyle])

  return (
    <CollapsibleTrigger
      data-slot="sources-trigger"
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
        "relative inline-flex cursor-pointer items-center gap-2 overflow-hidden rounded-full border border-border/80 bg-card/90 px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-[0_6px_20px_-12px_rgba(0,0,0,0.16)] backdrop-blur-md transition-colors select-none hover:border-border hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 dark:border-border/85 dark:bg-card/85",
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

      <span className="relative z-10 inline-flex items-center gap-2">
        {visibleFavicons && visibleFavicons.length > 0 ? (
          <span className="flex items-center -space-x-1.5">
            {visibleFavicons.map((src, idx) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={`${src}-${idx}`}
                src={src}
                alt=""
                className="size-4 rounded-full border border-background bg-background object-contain"
              />
            ))}
          </span>
        ) : (
          <span className="inline-flex shrink-0 items-center [&>svg]:size-3.5">
            {icon ?? <BookOpenIcon />}
          </span>
        )}

        <span>
          {children ??
            (count !== undefined
              ? `Used ${count} ${count === 1 ? "source" : "sources"}`
              : "Sources")}
        </span>

        <ChevronDownIcon
          className={cn(
            "size-3.5 opacity-70 transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </span>
    </CollapsibleTrigger>
  )
}

function SourcesContent({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const { open, disableMotion } = React.useContext(SourcesContext)

  return (
    <VelvetSpringCollapse open={open} spring="bouncy" disableMotion={disableMotion}>
      <div className="pt-2.5 pb-1">
        <div
          data-slot="sources-content"
          className={cn("grid grid-cols-1 gap-2.5 sm:grid-cols-2", className)}
          {...props}
        >
          {children}
        </div>
      </div>
    </VelvetSpringCollapse>
  )
}

export interface SourceItemProps extends Omit<React.ComponentProps<"a">, "title"> {
  /** Source display title */
  title: React.ReactNode
  /** Destination URL */
  href: string
  /** Optional domain override (derived from href when omitted) */
  domain?: string
  /** Optional short description or snippet */
  excerpt?: React.ReactNode
  /** Optional favicon image URL */
  favicon?: string
  /** Optional citation index badge (e.g. 1) */
  index?: number | string
  /** Disables Velvet card press-lift, drag, and sheen interaction */
  disableMotion?: boolean
}

function SourceItem({
  title,
  href,
  domain,
  excerpt,
  favicon,
  index,
  disableMotion: localDisableMotion = false,
  className,
  style,
  target = "_blank",
  rel = "noreferrer noopener",
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  ...props
}: SourceItemProps) {
  const { disableMotion: rootDisableMotion } = React.useContext(SourcesContext)
  const resolvedDomain = domain ?? extractDomain(href)

  const liquid = useLiquidInteraction({
    disabled: localDisableMotion || rootDisableMotion,
    pressScale: 1.018,
    maxDrag: 4,
    dragFactor: 0.12,
    sheenSize: 200,
    sheenOpacity: 0.16,
  })

  const cardClassName = cn(
    "group/source-item relative flex cursor-pointer flex-col gap-1.5 overflow-hidden rounded-3xl border border-border/80 bg-card/95 p-3.5 text-left text-xs text-card-foreground shadow-[0_8px_28px_-14px_rgba(0,0,0,0.12)] backdrop-blur-md transition-[border-color,background-color] duration-200 select-none hover:border-border focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/35 dark:border-border/85 dark:bg-card/90",
    className
  )

  const body = (
    <>
      <div className="relative z-10 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
        <div className="flex min-w-0 items-center gap-1.5">
          {index !== undefined ? (
            <span className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-muted font-mono text-[10px] font-medium text-foreground">
              {index}
            </span>
          ) : null}
          {favicon ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={favicon}
              alt=""
              className="size-3.5 shrink-0 rounded-sm object-contain"
            />
          ) : (
            <GlobeIcon className="size-3.5 shrink-0 opacity-70" />
          )}
          <span className="truncate font-mono">{resolvedDomain}</span>
        </div>
        <ArrowUpRightIcon className="size-3.5 shrink-0 opacity-0 transition-[opacity,transform] duration-150 group-hover/source-item:translate-x-0.5 group-hover/source-item:-translate-y-0.5 group-hover/source-item:opacity-80" />
      </div>

      <div className="relative z-10 line-clamp-1 font-medium text-foreground">
        {title}
      </div>

      {excerpt ? (
        <p className="relative z-10 line-clamp-2 text-[11.5px] leading-relaxed text-muted-foreground">
          {excerpt}
        </p>
      ) : null}
    </>
  )

  if (liquid.isStatic) {
    return (
      <a
        href={href}
        target={target}
        rel={rel}
        data-slot="source-item"
        style={style}
        onPointerEnter={onPointerEnter}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        onPointerDown={onPointerDown}
        className={cardClassName}
        {...props}
      >
        {body}
      </a>
    )
  }

  return (
    <motion.a
      href={href}
      target={target}
      rel={rel}
      data-slot="source-item"
      style={
        liquid.motionStyle ? { ...liquid.motionStyle, ...style } : style
      }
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
      className={cardClassName}
      {...(props as React.ComponentProps<typeof motion.a>)}
    >
      {liquid.isActive ? (
        <motion.span
          aria-hidden="true"
          style={liquid.sheenStyle}
          className="pointer-events-none absolute inset-0 z-10 rounded-[inherit]"
        />
      ) : null}
      {body}
    </motion.a>
  )
}

export { InlineCitation, SourceItem, Sources, SourcesContent, SourcesTrigger }
