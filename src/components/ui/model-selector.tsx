"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  RotateCcwIcon,
  SearchIcon,
  ZapIcon,
} from "lucide-react"
import {
  animate,
  AnimatePresence,
  LayoutGroup,
  motion,
  useMotionValue,
  useSpring,
} from "motion/react"

import {
  getDropletMotion,
  isFocusVisible,
  isTouchPointer,
  useVelvetLayoutEnabled,
  useVelvetMotion,
  useVelvetSpring,
  useVelvetTransition,
  velvetDuration,
  velvetEase,
  velvetSprings,
  type VelvetSide,
} from "@/lib/motion"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button, type ButtonProps } from "@/components/ui/button"
import { Popover, PopoverTrigger } from "@/components/ui/popover"
import { Slider } from "@/components/ui/slider"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export type ReasoningEffort =
  | "instant"
  | "low"
  | "medium"
  | "high"
  | "xhigh"
  | "max"

export const REASONING_EFFORT_LABELS: Record<ReasoningEffort, string> = {
  instant: "Instant",
  low: "Low",
  medium: "Medium",
  high: "High",
  xhigh: "Extra High",
  max: "Max",
}

const DEFAULT_EFFORT_LEVELS: ReasoningEffort[] = [
  "instant",
  "low",
  "medium",
  "high",
  "xhigh",
  "max",
]

type SelectorView = "effort" | "models"

interface CardDeformTargets {
  x: number
  scaleX: number
  scaleY: number
}

interface ModelSelectorContextValue {
  value?: string
  modelLabel?: React.ReactNode
  onValueChange: (nextValue: string) => void
  effort: ReasoningEffort
  defaultEffort: ReasoningEffort
  onEffortChange: (nextEffort: ReasoningEffort) => void
  fastMode: boolean
  onFastModeChange: (nextFast: boolean) => void
  open: boolean
  setOpen: (next: boolean) => void
  view: SelectorView
  setView: (next: SelectorView) => void
  search: string
  setSearch: (next: string) => void
  hoveredItem: string | null
  setHoveredItem: (value: string | null) => void
  hoverLayoutId: string
  setCardDeform: (next: CardDeformTargets) => void
  cardDeformRef: React.RefObject<((next: CardDeformTargets) => void) | null>
  triggerRef: React.RefObject<HTMLElement | null>
  disableMotion: boolean
}

const ModelSelectorContext = React.createContext<ModelSelectorContextValue>({
  value: undefined,
  modelLabel: undefined,
  onValueChange: () => {},
  effort: "medium",
  defaultEffort: "medium",
  onEffortChange: () => {},
  fastMode: false,
  onFastModeChange: () => {},
  open: false,
  setOpen: () => {},
  view: "effort",
  setView: () => {},
  search: "",
  setSearch: () => {},
  hoveredItem: null,
  setHoveredItem: () => {},
  hoverLayoutId: "velvet-model-hover",
  setCardDeform: () => {},
  cardDeformRef: { current: null },
  triggerRef: { current: null },
  disableMotion: false,
})

export function useModelSelector() {
  return React.useContext(ModelSelectorContext)
}

export interface ModelSelectorProps {
  /** Selected model id (controlled) */
  value?: string
  /** Initial model id (uncontrolled) */
  defaultValue?: string
  /** Human-readable name of the active model shown on the trigger & effort header */
  modelLabel?: React.ReactNode
  /** Called when the user selects a model */
  onValueChange?: (value: string) => void
  /** Selected reasoning effort level (controlled) */
  effort?: ReasoningEffort
  /** Initial / reset target reasoning effort level */
  defaultEffort?: ReasoningEffort
  /** Called when the user changes reasoning effort */
  onEffortChange?: (effort: ReasoningEffort) => void
  /** Fast Mode toggle state (top-left bolt control) */
  fastMode?: boolean
  /** Initial Fast Mode state (uncontrolled) */
  defaultFastMode?: boolean
  /** Called when Fast Mode is toggled */
  onFastModeChange?: (fastMode: boolean) => void
  /** Initial popover view ("effort" shows the floating slider card; "models" opens straight to the model list) */
  defaultView?: SelectorView
  /** Controlled popover open state */
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  disableMotion?: boolean
  children: React.ReactNode
}

function ModelSelector({
  value: controlledValue,
  defaultValue,
  modelLabel,
  onValueChange,
  effort: controlledEffort,
  defaultEffort = "medium",
  onEffortChange,
  fastMode: controlledFastMode,
  defaultFastMode = false,
  onFastModeChange,
  defaultView = "effort",
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  disableMotion = false,
  children,
}: ModelSelectorProps) {
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue)
  const [uncontrolledEffort, setUncontrolledEffort] =
    React.useState<ReasoningEffort>(defaultEffort)
  const [uncontrolledFastMode, setUncontrolledFastMode] =
    React.useState(defaultFastMode)
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const [view, setView] = React.useState<SelectorView>(defaultView)
  const [search, setSearch] = React.useState("")
  const [hoveredItem, setHoveredItem] = React.useState<string | null>(null)
  const hoverId = React.useId()
  const cardDeformRef = React.useRef<((next: CardDeformTargets) => void) | null>(
    null
  )
  const triggerRef = React.useRef<HTMLElement | null>(null)

  const setCardDeform = React.useCallback((next: CardDeformTargets) => {
    cardDeformRef.current?.(next)
  }, [])

  const value = controlledValue !== undefined ? controlledValue : uncontrolledValue
  const effort =
    controlledEffort !== undefined ? controlledEffort : uncontrolledEffort
  const fastMode =
    controlledFastMode !== undefined ? controlledFastMode : uncontrolledFastMode
  const open = controlledOpen !== undefined ? controlledOpen : uncontrolledOpen

  const handleOpenChange = React.useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) setUncontrolledOpen(next)
      if (!next) {
        setSearch("")
        setHoveredItem(null)
        setView(defaultView)
      }
      onOpenChange?.(next)
    },
    [controlledOpen, onOpenChange, defaultView]
  )

  const handleValueChange = React.useCallback(
    (next: string) => {
      if (controlledValue === undefined) setUncontrolledValue(next)
      onValueChange?.(next)
      if (defaultView === "effort") {
        setView("effort")
        setSearch("")
        setHoveredItem(null)
      } else {
        handleOpenChange(false)
      }
    },
    [controlledValue, onValueChange, defaultView, handleOpenChange]
  )

  const handleEffortChange = React.useCallback(
    (next: ReasoningEffort) => {
      if (controlledEffort === undefined) setUncontrolledEffort(next)
      onEffortChange?.(next)
    },
    [controlledEffort, onEffortChange]
  )

  const handleFastModeChange = React.useCallback(
    (next: boolean) => {
      if (controlledFastMode === undefined) setUncontrolledFastMode(next)
      onFastModeChange?.(next)
    },
    [controlledFastMode, onFastModeChange]
  )

  const ctx = React.useMemo<ModelSelectorContextValue>(
    () => ({
      value,
      modelLabel,
      onValueChange: handleValueChange,
      effort,
      defaultEffort,
      onEffortChange: handleEffortChange,
      fastMode,
      onFastModeChange: handleFastModeChange,
      open,
      setOpen: handleOpenChange,
      view,
      setView,
      search,
      setSearch,
      hoveredItem,
      setHoveredItem,
      hoverLayoutId: `velvet-model-hover-${hoverId}`,
      setCardDeform,
      cardDeformRef,
      triggerRef,
      disableMotion,
    }),
    [
      value,
      modelLabel,
      handleValueChange,
      effort,
      defaultEffort,
      handleEffortChange,
      fastMode,
      handleFastModeChange,
      open,
      handleOpenChange,
      view,
      search,
      hoveredItem,
      hoverId,
      setCardDeform,
      disableMotion,
    ]
  )

  return (
    <ModelSelectorContext.Provider value={ctx}>
      <Popover open={open} onOpenChange={handleOpenChange}>
        {children}
      </Popover>
    </ModelSelectorContext.Provider>
  )
}

export interface ModelSelectorTriggerProps extends ButtonProps {
  /** Override active model label displayed on the pill */
  label?: React.ReactNode
  /** Shows the active reasoning effort beside the model name */
  showEffort?: boolean
  /** Hover tooltip hint shown while the selector popover is closed (pass false to hide) */
  tooltip?: React.ReactNode | false
}

function ModelSelectorTrigger({
  label,
  showEffort = true,
  tooltip = "Select model & reasoning effort",
  variant = "secondary",
  size = "sm",
  className,
  children,
  disableMotion: localDisableMotion = false,
  ...props
}: ModelSelectorTriggerProps) {
  const {
    value,
    modelLabel,
    effort,
    fastMode,
    open,
    triggerRef,
    disableMotion: rootDisableMotion,
  } = useModelSelector()
  const { disabled: globalDisabled } = useVelvetMotion()
  const bouncy = useVelvetSpring("bouncy")
  const snappy = useVelvetSpring("snappy")
  const fadeTransition = useVelvetTransition({
    duration: velvetDuration.fast,
    ease: velvetEase,
  })
  const isDisabledMotion = localDisableMotion || rootDisableMotion
  const isStatic = isDisabledMotion || globalDisabled

  const displayModel = label ?? modelLabel ?? value ?? "Select model"
  const modelKey =
    typeof displayModel === "string" || typeof displayModel === "number"
      ? String(displayModel)
      : (value ?? "model")

  const buttonEl = (
    <Button
      ref={(node: HTMLButtonElement | null) => {
        triggerRef.current = node
      }}
      type="button"
      data-slot="model-selector-trigger"
      data-open={open ? "true" : "false"}
      data-fast-mode={fastMode ? "true" : "false"}
      variant={variant}
      size={size}
      disableMotion={isDisabledMotion}
      className={cn(
        "h-8 gap-0 rounded-full bg-muted/75 pr-2.5 pl-3 text-xs font-medium text-foreground hover:bg-muted dark:bg-muted/55 dark:hover:bg-muted/75",
        className
      )}
      {...props}
    >
      {children ?? (
        <span className="inline-flex items-center">
          {isStatic ? (
            fastMode ? (
              <ZapIcon className="mr-1.5 size-3.5 shrink-0 fill-amber-500 text-amber-500" />
            ) : null
          ) : (
            <AnimatePresence initial={false}>
              {fastMode ? (
                <motion.span
                  key="fast-bolt"
                  initial={{ width: 0, opacity: 0, scale: 0.4 }}
                  animate={{ width: "auto", opacity: 1, scale: 1 }}
                  exit={{ width: 0, opacity: 0, scale: 0.4 }}
                  transition={{
                    width: bouncy,
                    scale: bouncy,
                    opacity: fadeTransition,
                  }}
                  className="inline-flex shrink-0 items-center overflow-hidden"
                >
                  <ZapIcon className="mr-1.5 size-3.5 shrink-0 fill-amber-500 text-amber-500" />
                </motion.span>
              ) : null}
            </AnimatePresence>
          )}

          <span className="relative inline-flex max-w-40 items-center overflow-hidden py-0.5">
            {isStatic ? (
              <span className="truncate">{displayModel}</span>
            ) : (
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={modelKey}
                  initial={{ opacity: 0, y: 7, filter: "blur(2px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -7, filter: "blur(2px)" }}
                  transition={{
                    y: snappy,
                    opacity: fadeTransition,
                    filter: fadeTransition,
                  }}
                  className="inline-block truncate"
                >
                  {displayModel}
                </motion.span>
              </AnimatePresence>
            )}
          </span>

          {showEffort && effort ? (
            <span className="relative ml-1.5 inline-flex items-center overflow-hidden py-0.5 font-normal text-muted-foreground">
              {isStatic ? (
                <span>{REASONING_EFFORT_LABELS[effort]}</span>
              ) : (
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={effort}
                    initial={{ opacity: 0, y: 7, filter: "blur(2px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -7, filter: "blur(2px)" }}
                    transition={{
                      y: snappy,
                      opacity: fadeTransition,
                      filter: fadeTransition,
                    }}
                    className="inline-block whitespace-nowrap"
                  >
                    {REASONING_EFFORT_LABELS[effort]}
                  </motion.span>
                </AnimatePresence>
              )}
            </span>
          ) : null}

          <ChevronDownIcon
            aria-hidden="true"
            className={cn(
              "ml-1.5 size-3 shrink-0 text-muted-foreground/75 transition-transform duration-200",
              open && "rotate-180"
            )}
          />
        </span>
      )}
    </Button>
  )

  if (!tooltip) {
    return <PopoverTrigger render={buttonEl} />
  }

  return (
    <TooltipProvider>
      <Tooltip open={open ? false : undefined}>
        <TooltipTrigger render={<PopoverTrigger render={buttonEl} />} />
        <TooltipContent
          side="top"
          sideOffset={8}
          disableMotion={isDisabledMotion}
        >
          {tooltip}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

/**
 * Smooth height-morphing wrapper so toggling between the compact Effort card
 * and the taller Model picker list fluidly morphs the floating popover shell.
 */
function MorphingPopoverBody({
  disableMotion,
  children,
}: {
  disableMotion: boolean
  children: React.ReactNode
}) {
  const { timeScale, disabled: globalDisabled } = useVelvetMotion()
  const isStatic = disableMotion || globalDisabled

  const innerRef = React.useRef<HTMLDivElement | null>(null)
  const hasMeasuredRef = React.useRef(false)
  const [hasMeasured, setHasMeasured] = React.useState(false)

  const springConfig = React.useMemo(() => {
    const base = velvetSprings.velvet
    if (isStatic) return { stiffness: 1000, damping: 100, mass: 0.1 }
    return {
      stiffness: base.stiffness * timeScale * timeScale,
      damping: base.damping * timeScale,
      mass: base.mass,
    }
  }, [isStatic, timeScale])

  const rawHeight = useMotionValue(0)
  const height = useSpring(rawHeight, springConfig)

  React.useLayoutEffect(() => {
    if (isStatic) return
    const el = innerRef.current
    if (!el) return

    const sync = () => {
      // Use offsetHeight (untransformed layout height) so Popover's droplet scaleY(0.26)
      // entrance never clips or mismeasures the inner card!
      const next = el.offsetHeight
      if (next <= 0) return
      if (!hasMeasuredRef.current) {
        rawHeight.jump(next)
        height.jump(next)
        hasMeasuredRef.current = true
        return
      }
      rawHeight.set(next)
    }

    sync()

    if (typeof ResizeObserver === "undefined") {
      const raf = requestAnimationFrame(() => setHasMeasured(true))
      return () => cancelAnimationFrame(raf)
    }

    const observer = new ResizeObserver(() => {
      setHasMeasured(true)
      sync()
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [isStatic, rawHeight, height])

  if (isStatic) {
    return <div>{children}</div>
  }

  return (
    <motion.div
      style={{ height: hasMeasured ? height : "auto" }}
      className="overflow-hidden will-change-[height]"
    >
      <div ref={innerRef} className="relative w-full min-w-0">
        {children}
      </div>
    </motion.div>
  )
}

export interface ModelSelectorContentProps
  extends Omit<PopoverPrimitive.Popup.Props, "children">,
    Pick<
      PopoverPrimitive.Positioner.Props,
      "align" | "alignOffset" | "side" | "sideOffset"
    > {
  /** Shows an inline search box in the model picker view */
  searchable?: boolean
  searchPlaceholder?: string
  /** Available discrete effort stops for the step slider */
  effortLevels?: ReasoningEffort[]
  /** Hides the effort slider card and renders only the model list */
  hideEffort?: boolean
  children?: React.ReactNode
}

function ModelSelectorContent({
  searchable = false,
  searchPlaceholder = "Filter models...",
  effortLevels = DEFAULT_EFFORT_LEVELS,
  hideEffort = false,
  side = "top",
  align,
  alignOffset,
  sideOffset = 10,
  className,
  children,
  ...props
}: ModelSelectorContentProps) {
  const {
    value,
    modelLabel,
    effort,
    defaultEffort,
    onEffortChange,
    fastMode,
    onFastModeChange,
    open,
    view,
    setView,
    search,
    setSearch,
    setHoveredItem,
    hoverLayoutId,
    cardDeformRef,
    triggerRef,
    disableMotion,
  } = useModelSelector()
  const { timeScale, disabled: globalDisabled } = useVelvetMotion()
  const gentle = useVelvetSpring("gentle")
  const bouncy = useVelvetSpring("bouncy")
  const snappy = useVelvetSpring("snappy")
  const fadeTransition = useVelvetTransition({
    duration: velvetDuration.fast,
    ease: velvetEase,
  })
  const isStatic = disableMotion || globalDisabled

  // Freeze centered offset once on open so the floating card opens dead-center
  // over the trigger and stays rock-solid pinned even as trigger text width changes.
  const [lockedOffset, setLockedOffset] = React.useState(0)
  React.useLayoutEffect(() => {
    if (!open || align !== undefined || alignOffset !== undefined) return
    const triggerWidth = triggerRef.current?.offsetWidth ?? 160
    const cardWidth = 288 // w-72
    setLockedOffset(Math.round((triggerWidth - cardWidth) / 2))
  }, [open, align, alignOffset, triggerRef])

  const resolvedAlign = align ?? "start"
  const resolvedAlignOffset =
    alignOffset !== undefined
      ? alignOffset
      : align === undefined
        ? lockedOffset
        : 0

  const cardSpringConfig = React.useMemo(() => {
    const base = velvetSprings.bouncy
    if (isStatic) return { stiffness: 1000, damping: 100, mass: 0.1 }
    return {
      stiffness: base.stiffness * timeScale * timeScale,
      damping: base.damping * timeScale,
      mass: base.mass,
    }
  }, [isStatic, timeScale])

  const rawCardX = useMotionValue(0)
  const rawCardScaleX = useMotionValue(1)
  const rawCardScaleY = useMotionValue(1)
  const cardX = useSpring(rawCardX, cardSpringConfig)
  const cardScaleX = useSpring(rawCardScaleX, cardSpringConfig)
  const cardScaleY = useSpring(rawCardScaleY, cardSpringConfig)

  React.useEffect(() => {
    if (!open || isStatic) {
      rawCardX.set(0)
      rawCardScaleX.set(1)
      rawCardScaleY.set(1)
    }
  }, [open, isStatic, rawCardX, rawCardScaleX, rawCardScaleY])

  React.useEffect(() => {
    cardDeformRef.current = (next) => {
      if (isStatic) return
      rawCardX.set(next.x)
      rawCardScaleX.set(next.scaleX)
      rawCardScaleY.set(next.scaleY)
    }
    return () => {
      cardDeformRef.current = null
    }
  }, [cardDeformRef, isStatic, rawCardX, rawCardScaleX, rawCardScaleY])

  const activeView: SelectorView = hideEffort ? "models" : view
  const activeModelTitle = modelLabel ?? value ?? "Select model"
  const canReset = effort !== defaultEffort || fastMode

  const effortCard = (
    <div className="flex flex-col gap-3.5 px-1 py-0.5">
      <div className="grid grid-cols-[28px_1fr_28px] items-start gap-2">
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-pressed={fastMode}
          aria-label={fastMode ? "Disable Fast Mode" : "Enable Fast Mode"}
          title={fastMode ? "Fast Mode: On" : "Fast Mode: Off"}
          disableMotion={disableMotion}
          onClick={() => onFastModeChange(!fastMode)}
          className={cn(
            "size-7 rounded-full transition-colors",
            fastMode
              ? "bg-amber-500/15 text-amber-500 hover:bg-amber-500/22 hover:text-amber-500"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <ZapIcon
            className={cn("size-3.5", fastMode && "fill-current")}
          />
        </Button>

        <div className="flex min-w-0 flex-col items-center gap-0.5 text-center">
          <div className="relative flex h-6 items-center justify-center overflow-hidden">
            {isStatic ? (
              <span className="text-[15px] font-semibold tracking-tight text-foreground">
                {REASONING_EFFORT_LABELS[effort]}
              </span>
            ) : (
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={effort}
                  initial={{ opacity: 0, y: 9, filter: "blur(2px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -9, filter: "blur(2px)" }}
                  transition={{
                    y: bouncy,
                    opacity: fadeTransition,
                    filter: fadeTransition,
                  }}
                  className="text-[15px] font-semibold tracking-tight text-foreground"
                >
                  {REASONING_EFFORT_LABELS[effort]}
                </motion.span>
              </AnimatePresence>
            )}
          </div>

          <Button
            type="button"
            variant="ghost"
            size="xs"
            data-slot="model-selector-switch-models"
            disableMotion={disableMotion}
            onClick={() => setView("models")}
            className="h-6 max-w-full gap-0.5 rounded-full px-2 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <span className="truncate">{activeModelTitle}</span>
            <ChevronRightIcon className="size-3.5 shrink-0 opacity-75" />
          </Button>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          disabled={!canReset}
          disableMotion={disableMotion}
          aria-label="Reset reasoning effort"
          onClick={() => {
            onEffortChange(defaultEffort)
            onFastModeChange(false)
          }}
          className="size-7 rounded-full text-muted-foreground hover:text-foreground"
        >
          <RotateCcwIcon className="size-3.5" />
        </Button>
      </div>

      <ModelSelectorEffort levels={effortLevels} />
    </div>
  )

  const modelList = (
    <div className="flex flex-col gap-1.5">
      {!hideEffort ? (
        <div className="flex items-center justify-between gap-2 px-0.5">
          <Button
            type="button"
            variant="ghost"
            size="xs"
            disableMotion={disableMotion}
            onClick={() => {
              setSearch("")
              setHoveredItem(null)
              setView("effort")
            }}
            className="h-7 gap-1 rounded-full px-2 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <ChevronLeftIcon className="size-3.5" />
            <span>Back</span>
          </Button>
          <span className="pr-2 text-[11px] font-medium text-muted-foreground">
            Models
          </span>
        </div>
      ) : null}

      {searchable ? (
        <div className="flex items-center gap-2 rounded-2xl bg-muted/55 px-2.5 py-1.5">
          <SearchIcon className="size-3.5 shrink-0 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground"
          />
        </div>
      ) : null}

      <LayoutGroup id={hoverLayoutId} inherit={false}>
        <motion.div
          layoutScroll
          onPointerLeave={() => setHoveredItem(null)}
          style={{
            maskImage:
              "linear-gradient(to bottom, transparent 0%, black 7%, black 93%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 0%, black 7%, black 93%, transparent 100%)",
          }}
          className="no-scrollbar flex max-h-60 flex-col gap-1 overflow-y-auto py-2"
        >
          {children}
        </motion.div>
      </LayoutGroup>
    </div>
  )

  const cardShellClassName = cn(
    "w-72 max-w-[calc(100vw-1.5rem)] rounded-[26px] bg-popover/80 p-3 text-popover-foreground shadow-[0_18px_48px_-14px_rgba(0,0,0,0.28)] ring-1 ring-foreground/10 backdrop-blur-2xl backdrop-saturate-150 outline-hidden dark:bg-popover/72 dark:ring-white/12",
    className
  )

  const innerContent = (
    <MorphingPopoverBody disableMotion={disableMotion}>
      {isStatic ? (
        activeView === "effort" ? effortCard : modelList
      ) : (
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: activeView === "models" ? 8 : -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: activeView === "models" ? -6 : 6 }}
            transition={{
              y: snappy,
              opacity: fadeTransition,
            }}
            className="w-full"
          >
            {activeView === "effort" ? effortCard : modelList}
          </motion.div>
        </AnimatePresence>
      )}
    </MorphingPopoverBody>
  )

  const exitTransition = useVelvetTransition({
    duration: 0.18,
    ease: velvetEase,
  })
  const normalizedSide: VelvetSide =
    side === "top" || side === "bottom" || side === "left" || side === "right"
      ? side
      : side === "inline-start"
        ? "left"
        : side === "inline-end"
          ? "right"
          : "top"
  const droplet = getDropletMotion(normalizedSide)

  return (
    <PopoverPrimitive.Portal keepMounted>
      <AnimatePresence>
        {open ? (
          <PopoverPrimitive.Positioner
            key="model-selector-positioner"
            align={resolvedAlign}
            alignOffset={resolvedAlignOffset}
            side={side}
            sideOffset={sideOffset}
            collisionPadding={12}
            className="z-50"
          >
            <motion.div
              style={
                isStatic
                  ? undefined
                  : {
                      x: cardX,
                      scaleX: cardScaleX,
                      scaleY: cardScaleY,
                    }
              }
            >
              <PopoverPrimitive.Popup
                data-slot="model-selector-content"
                render={
                  isStatic ? (
                    <div className={cardShellClassName} />
                  ) : (
                    <motion.div
                      layoutRoot
                      style={{ transformOrigin: droplet.origin }}
                      initial={droplet.initial}
                      animate={{ ...droplet.animate, borderRadius: 26 }}
                      exit={{
                        ...droplet.exit,
                        transition: exitTransition,
                      }}
                      transition={gentle}
                      className={cardShellClassName}
                    />
                  )
                }
                {...props}
              >
                {innerContent}
              </PopoverPrimitive.Popup>
            </motion.div>
          </PopoverPrimitive.Positioner>
        ) : null}
      </AnimatePresence>
    </PopoverPrimitive.Portal>
  )
}

export interface ModelSelectorGroupProps extends React.ComponentProps<"div"> {
  label?: React.ReactNode
}

function ModelSelectorGroup({
  label,
  className,
  children,
  ...props
}: ModelSelectorGroupProps) {
  return (
    <div
      data-slot="model-selector-group"
      className={cn("flex flex-col gap-0.5 py-0.5", className)}
      {...props}
    >
      {label ? (
        <div className="px-2.5 py-1 text-[10.5px] font-semibold tracking-wider text-muted-foreground/80 uppercase">
          {label}
        </div>
      ) : null}
      {children}
    </div>
  )
}

export interface ModelSelectorItemProps
  extends Omit<React.ComponentProps<"button">, "value"> {
  value: string
  /** Primary model name */
  name: string
  /** Optional short capability or speed hint */
  description?: React.ReactNode
  /** Optional capability badge (e.g. "Fast", "Reasoning", "1M") */
  badge?: React.ReactNode
  /** Optional leading provider icon */
  icon?: React.ReactNode
  /** Search keywords matched when searchable is enabled */
  keywords?: string
}

function ModelSelectorItem({
  value: itemValue,
  name,
  description,
  badge,
  icon,
  keywords,
  className,
  onClick,
  onPointerEnter,
  onFocus,
  ...props
}: ModelSelectorItemProps) {
  const {
    value: selectedValue,
    onValueChange,
    search,
    hoveredItem,
    setHoveredItem,
    hoverLayoutId,
    disableMotion,
  } = useModelSelector()
  const { disabled: globalDisabled } = useVelvetMotion()
  const gentle = useVelvetSpring("gentle")
  const micro = useVelvetSpring("micro")
  const layoutEnabled = useVelvetLayoutEnabled(disableMotion)
  const isStatic = disableMotion || globalDisabled

  const normalizedQuery = search.trim().toLowerCase()
  if (normalizedQuery) {
    const haystack = `${name} ${itemValue} ${keywords ?? ""}`.toLowerCase()
    if (!haystack.includes(normalizedQuery)) return null
  }

  const isSelected = selectedValue === itemValue
  const isHighlighted =
    hoveredItem !== null ? hoveredItem === itemValue : isSelected

  return (
    <button
      type="button"
      data-slot="model-selector-item"
      data-selected={isSelected ? "true" : "false"}
      onPointerEnter={(e) => {
        if (!isTouchPointer(e)) {
          setHoveredItem(itemValue)
        }
        onPointerEnter?.(e)
      }}
      onFocus={(e) => {
        if (isFocusVisible(e.currentTarget)) {
          setHoveredItem(itemValue)
        }
        onFocus?.(e)
      }}
      onClick={(e) => {
        onValueChange(itemValue)
        onClick?.(e)
      }}
      className={cn(
        "group/model-item relative flex w-full cursor-pointer items-center justify-between gap-2 rounded-2xl px-2.5 py-2 text-left transition-colors outline-none select-none",
        className
      )}
      {...props}
    >
      {isHighlighted ? (
        !isStatic && layoutEnabled ? (
          <motion.span
            key="model-glide-pill"
            aria-hidden="true"
            layoutId={hoverLayoutId}
            transition={gentle}
            className="pointer-events-none absolute inset-0 rounded-[inherit] bg-muted/85 ring-1 ring-border/75"
          />
        ) : (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit] bg-muted/85 ring-1 ring-border/75"
          />
        )
      ) : null}

      <div className="relative z-10 flex min-w-0 flex-1 items-start gap-2">
        {icon ? (
          <span className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground [&>svg]:size-3.5">
            {icon}
          </span>
        ) : null}
        <div className="flex min-w-0 flex-col gap-0.5">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-xs font-medium text-foreground">
              {name}
            </span>
            {badge ? (
              <Badge
                variant="outline"
                disableMotion
                className="h-4 px-1.5 font-mono text-[9.5px] text-muted-foreground"
              >
                {badge}
              </Badge>
            ) : null}
          </div>
          {description ? (
            <span className="line-clamp-1 text-[11px] text-muted-foreground">
              {description}
            </span>
          ) : null}
        </div>
      </div>

      <span className="relative z-10 inline-flex size-4 shrink-0 items-center justify-center text-primary">
        {isStatic ? (
          isSelected ? (
            <CheckIcon className="size-3.5" />
          ) : null
        ) : (
          <AnimatePresence initial={false}>
            {isSelected ? (
              <motion.span
                key="check"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                transition={micro}
                className="inline-flex items-center justify-center"
              >
                <CheckIcon className="size-3.5" />
              </motion.span>
            ) : null}
          </AnimatePresence>
        )}
      </span>
    </button>
  )
}

export interface ModelSelectorEffortProps extends React.ComponentProps<"div"> {
  /** Discrete effort stops powered by Velvet's Slider component */
  levels?: ReasoningEffort[]
}

function ModelSelectorEffort({
  levels = DEFAULT_EFFORT_LEVELS,
  className,
  ...props
}: ModelSelectorEffortProps) {
  const { effort, onEffortChange, setCardDeform, disableMotion } =
    useModelSelector()
  const { timeScale, disabled: globalDisabled } = useVelvetMotion()
  const isStatic = disableMotion || globalDisabled

  const safeLevels = levels.length > 1 ? levels : DEFAULT_EFFORT_LEVELS
  const activeIndex = Math.max(
    0,
    safeLevels.findIndex((item) => item === effort)
  )
  const maxIdx = safeLevels.length - 1

  const [sliderPos, setSliderPos] = React.useState(activeIndex)
  const sliderPosRef = React.useRef(activeIndex)
  const isInteractingRef = React.useRef(false)
  const snapAnimRef = React.useRef<ReturnType<typeof animate> | null>(null)
  const wrapperRef = React.useRef<HTMLDivElement | null>(null)
  const dragOriginXRef = React.useRef<number | null>(null)

  const resetCardDeform = React.useCallback(() => {
    dragOriginXRef.current = null
    setCardDeform({ x: 0, scaleX: 1, scaleY: 1 })
  }, [setCardDeform])

  React.useEffect(() => {
    return () => {
      resetCardDeform()
    }
  }, [resetCardDeform])

  const attachDragDeformListeners = React.useCallback(() => {
    if (isStatic) return
    const handleMove = (e: PointerEvent) => {
      const rect = wrapperRef.current?.getBoundingClientRect()
      if (!rect || dragOriginXRef.current === null) return

      // Subtle directional lean + rubber-band stretch past track edges
      const dragDelta = e.clientX - dragOriginXRef.current
      const overLeft = Math.max(0, rect.left - e.clientX)
      const overRight = Math.max(0, e.clientX - rect.right)
      const overEdge = overRight - overLeft

      const leanX =
        3.2 * Math.tanh(dragDelta / 120) + 4.5 * Math.tanh(overEdge / 90)
      const edgeStretch = Math.min(0.022, Math.abs(overEdge) * 0.00035)
      const activeStretch = 0.014 + edgeStretch

      setCardDeform({
        x: leanX,
        scaleX: 1 + activeStretch,
        scaleY: 1 - activeStretch * 0.55,
      })
    }

    const handleUp = () => {
      window.removeEventListener("pointermove", handleMove)
      window.removeEventListener("pointerup", handleUp)
      window.removeEventListener("pointercancel", handleUp)
      resetCardDeform()
    }

    window.addEventListener("pointermove", handleMove, { passive: true })
    window.addEventListener("pointerup", handleUp)
    window.addEventListener("pointercancel", handleUp)
  }, [isStatic, resetCardDeform, setCardDeform])

  const stopSnap = React.useCallback(() => {
    snapAnimRef.current?.stop()
    snapAnimRef.current = null
  }, [])

  const springToStop = React.useCallback(
    (targetStop: number) => {
      stopSnap()
      const from = sliderPosRef.current
      if (isStatic || Math.abs(from - targetStop) < 0.004) {
        sliderPosRef.current = targetStop
        setSliderPos(targetStop)
        return
      }
      const base = velvetSprings.bouncy
      snapAnimRef.current = animate(from, targetStop, {
        type: "spring",
        stiffness: base.stiffness * timeScale * timeScale,
        damping: base.damping * timeScale,
        mass: base.mass,
        onUpdate: (latest) => {
          sliderPosRef.current = latest
          setSliderPos(latest)
        },
        onComplete: () => {
          sliderPosRef.current = targetStop
          setSliderPos(targetStop)
          snapAnimRef.current = null
        },
      })
    },
    [isStatic, stopSnap, timeScale]
  )

  React.useEffect(() => {
    return () => stopSnap()
  }, [stopSnap])

  // Smoothly glide thumb when effort changes externally (e.g. Reset button or keyboard)
  React.useEffect(() => {
    if (isInteractingRef.current) return
    if (Math.abs(sliderPosRef.current - activeIndex) > 0.004) {
      springToStop(activeIndex)
    }
  }, [activeIndex, springToStop])

  return (
    <div
      ref={wrapperRef}
      data-slot="model-selector-effort"
      onPointerDown={(e) => {
        if (!isStatic) {
          dragOriginXRef.current = e.clientX
          setCardDeform({ x: 0, scaleX: 1.014, scaleY: 0.992 })
          attachDragDeformListeners()
        }
      }}
      className={cn("flex w-full items-center px-1 py-0.5", className)}
      {...props}
    >
      <Slider
        min={0}
        max={maxIdx}
        step={0.01}
        stops={safeLevels.length}
        value={sliderPos}
        disableMotion={disableMotion}
        showValueTooltip={false}
        aria-label="Reasoning effort"
        onValueChange={(next) => {
          stopSnap()
          isInteractingRef.current = true
          const raw = Array.isArray(next) ? next[0] : next
          const clamped = Math.min(maxIdx, Math.max(0, raw))
          sliderPosRef.current = clamped
          setSliderPos(clamped)

          const nearestIdx = Math.min(maxIdx, Math.max(0, Math.round(clamped)))
          const nearestLevel = safeLevels[nearestIdx]
          if (nearestLevel && nearestLevel !== effort) {
            onEffortChange(nearestLevel)
          }
        }}
        onValueCommitted={(next) => {
          isInteractingRef.current = false
          const raw = Array.isArray(next) ? next[0] : next
          const nearestIdx = Math.min(maxIdx, Math.max(0, Math.round(raw)))
          const nearestLevel = safeLevels[nearestIdx]
          if (nearestLevel && nearestLevel !== effort) {
            onEffortChange(nearestLevel)
          }
          springToStop(nearestIdx)
        }}
      />
    </div>
  )
}

export {
  ModelSelector,
  ModelSelectorContent,
  ModelSelectorEffort,
  ModelSelectorGroup,
  ModelSelectorItem,
  ModelSelectorTrigger,
}
