"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { CornerDownRightIcon } from "lucide-react"
import { motion } from "motion/react"

import {
  useLiquidInteraction,
  useVelvetMotion,
  useVelvetSpring,
  useVelvetTransition,
  velvetDuration,
  velvetEase,
} from "@/lib/motion"
import { cn } from "@/lib/utils"

interface PromptSuggestionsContextValue {
  variant: "pill" | "card"
  stagger: number
  disableMotion: boolean
}

const PromptSuggestionsContext =
  React.createContext<PromptSuggestionsContextValue>({
    variant: "pill",
    stagger: 0.04,
    disableMotion: false,
  })

const promptSuggestionsVariants = cva("w-full", {
  variants: {
    variant: {
      pill: "flex flex-wrap items-center gap-2",
      card: "grid grid-cols-1 gap-2.5 sm:grid-cols-2",
    },
  },
  defaultVariants: {
    variant: "pill",
  },
})

export interface PromptSuggestionsProps
  extends React.ComponentProps<"div">,
    VariantProps<typeof promptSuggestionsVariants> {
  /** Delay between staggered item entrances in seconds */
  stagger?: number
  /** Enables horizontal single-row scrolling for pill suggestions */
  scrollable?: boolean
  disableMotion?: boolean
}

function PromptSuggestions({
  variant = "pill",
  stagger = 0.04,
  scrollable = false,
  disableMotion = false,
  className,
  children,
  ...props
}: PromptSuggestionsProps) {
  const resolvedVariant = variant ?? "pill"

  const ctx = React.useMemo<PromptSuggestionsContextValue>(
    () => ({
      variant: resolvedVariant,
      stagger,
      disableMotion,
    }),
    [resolvedVariant, stagger, disableMotion]
  )

  return (
    <PromptSuggestionsContext.Provider value={ctx}>
      <div
        data-slot="prompt-suggestions"
        data-variant={resolvedVariant}
        className={cn(
          promptSuggestionsVariants({ variant: resolvedVariant }),
          scrollable &&
            resolvedVariant === "pill" &&
            "no-scrollbar flex-nowrap overflow-x-auto pb-1",
          className
        )}
        {...props}
      >
        {React.Children.map(children, (child, index) => {
          if (!React.isValidElement<PromptSuggestionProps>(child)) return child
          if (child.props.index !== undefined) return child
          return React.cloneElement(child, { index })
        })}
      </div>
    </PromptSuggestionsContext.Provider>
  )
}

export interface PromptSuggestionProps
  extends Omit<React.ComponentProps<"button">, "title"> {
  /** Primary label (useful for card variant or shorthand pill text) */
  title?: React.ReactNode
  /** Optional subtitle shown in card variant */
  description?: React.ReactNode
  /** Optional leading icon */
  icon?: React.ReactNode
  /** Renders a subtle curved corner arrow on text-only pill suggestions to signal quick insert */
  showArrow?: boolean
  /** Override parent PromptSuggestions visual variant */
  variant?: "pill" | "card"
  /** Explicit stagger index (populated automatically by PromptSuggestions) */
  index?: number
  disableMotion?: boolean
}

function PromptSuggestion({
  title,
  description,
  icon,
  showArrow,
  variant: localVariant,
  index = 0,
  disableMotion: localDisableMotion = false,
  className,
  children,
  style,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  type = "button",
  ...props
}: PromptSuggestionProps) {
  const parent = React.useContext(PromptSuggestionsContext)
  const { disabled: globalDisabled } = useVelvetMotion()
  const gentle = useVelvetSpring("gentle")
  const enterDelay = useVelvetTransition({
    duration: velvetDuration.fast,
    delay: index * parent.stagger,
    ease: velvetEase,
  })
  const springDelay = useVelvetTransition({
    ...gentle,
    delay: index * parent.stagger,
  })

  const variant = localVariant ?? parent.variant
  const shouldShowArrow = showArrow ?? (variant === "pill" && !icon)
  const isStatic =
    localDisableMotion || parent.disableMotion || globalDisabled || Boolean(props.disabled)

  const liquid = useLiquidInteraction({
    disabled: isStatic,
    pressScale: variant === "card" ? 1.015 : 1.03,
    maxDrag: variant === "card" ? 4 : 5,
    dragFactor: 0.12,
    sheenSize: variant === "card" ? 180 : 110,
    sheenOpacity: 0.16,
  })

  const baseClassName = cn(
    "group/prompt-suggestion relative overflow-hidden border border-border/80 bg-card/75 text-left text-foreground backdrop-blur-md transition-[border-color,background-color,color] duration-200 outline-none select-none cursor-pointer hover:border-border hover:bg-muted/60 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 disabled:pointer-events-none disabled:opacity-50",
    variant === "pill"
      ? "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
      : "flex flex-col items-start gap-1.5 rounded-2xl p-3.5 text-sm shadow-[0_6px_20px_-14px_rgba(0,0,0,0.12)]",
    className
  )

  const body =
    variant === "card" ? (
      <>
        <div className="flex w-full items-center gap-2">
          {icon ? (
            <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-lg bg-muted/80 text-muted-foreground transition-colors group-hover/prompt-suggestion:text-foreground [&_svg]:size-3.5">
              {icon}
            </span>
          ) : null}
          {title ? (
            <span className="truncate font-medium text-foreground">
              {title}
            </span>
          ) : null}
        </div>
        {description ? (
          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {description}
          </p>
        ) : null}
        {children}
      </>
    ) : (
      <>
        {icon ? (
          <span className="inline-flex shrink-0 items-center justify-center [&_svg]:size-3.5">
            {icon}
          </span>
        ) : shouldShowArrow ? (
          <CornerDownRightIcon
            aria-hidden="true"
            className="size-3.5 shrink-0 opacity-60 transition-[transform,opacity] duration-200 group-hover/prompt-suggestion:translate-x-0.5 group-hover/prompt-suggestion:opacity-100"
          />
        ) : null}
        <span>{children ?? title}</span>
      </>
    )

  if (isStatic) {
    return (
      <button
        type={type}
        data-slot="prompt-suggestion"
        data-variant={variant}
        style={style}
        onPointerEnter={onPointerEnter}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        onPointerDown={onPointerDown}
        className={baseClassName}
        {...props}
      >
        {body}
      </button>
    )
  }

  return (
    <motion.button
      type={type}
      data-slot="prompt-suggestion"
      data-variant={variant}
      initial={{ opacity: 0, y: 8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        y: springDelay,
        scale: springDelay,
        opacity: enterDelay,
      }}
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
      className={baseClassName}
      {...(props as React.ComponentProps<typeof motion.button>)}
    >
      {liquid.isActive ? (
        <motion.span
          aria-hidden="true"
          style={liquid.sheenStyle}
          className="pointer-events-none absolute inset-0 z-10 rounded-[inherit]"
        />
      ) : null}
      {body}
    </motion.button>
  )
}

export { PromptSuggestion, PromptSuggestions }
