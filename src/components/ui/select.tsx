"use client"

import * as React from "react"
import { Select as SelectPrimitive } from "@base-ui/react/select"
import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from "lucide-react"
import { AnimatePresence, LayoutGroup, motion } from "motion/react"

import {
  VelvetLayoutGuard,
  getDropletMotion,
  isFocusVisible,
  isTouchPointer,
  useLiquidInteraction,
  useVelvetLayoutEnabled,
  useVelvetMotion,
  useVelvetSpring,
  useVelvetTransition,
  velvetEase,
  type VelvetSide,
} from "@/lib/motion"
import { cn } from "@/lib/utils"

interface SelectOpenContextValue {
  open: boolean
}

const SelectOpenContext = React.createContext<SelectOpenContextValue>({
  open: false,
})

interface SelectHoverContextValue {
  layoutId: string
  activeId: string | null
  setActiveId: (id: string | null) => void
  isStatic: boolean
}

const SelectHoverContext = React.createContext<SelectHoverContextValue>({
  layoutId: "select-hover",
  activeId: null,
  setActiveId: () => {},
  isStatic: false,
})

function normalizeSide(
  side?: SelectPrimitive.Positioner.Props["side"]
): VelvetSide {
  if (side === "top" || side === "bottom" || side === "left" || side === "right") {
    return side
  }
  if (side === "inline-start") return "left"
  if (side === "inline-end") return "right"
  return "bottom"
}

function Select<Value, Multiple extends boolean | undefined = false>({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  ...props
}: SelectPrimitive.Root.Props<Value, Multiple>) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : uncontrolledOpen

  return (
    <SelectOpenContext.Provider value={{ open }}>
      <SelectPrimitive.Root
        open={open}
        onOpenChange={(nextOpen, details) => {
          if (!isControlled) setUncontrolledOpen(nextOpen)
          onOpenChange?.(nextOpen, details)
        }}
        {...props}
      />
    </SelectOpenContext.Provider>
  )
}

function SelectGroup({ className, ...props }: SelectPrimitive.Group.Props) {
  return (
    <SelectPrimitive.Group
      data-slot="select-group"
      className={cn("scroll-my-1.5 p-1.5", className)}
      {...props}
    />
  )
}

function SelectValue({ className, ...props }: SelectPrimitive.Value.Props) {
  return (
    <SelectPrimitive.Value
      data-slot="select-value"
      className={cn("flex flex-1 text-left", className)}
      {...props}
    />
  )
}

function SelectTrigger({
  className,
  size = "default",
  children,
  disableMotion = false,
  disabled,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  ...props
}: SelectPrimitive.Trigger.Props & {
  size?: "sm" | "default"
  disableMotion?: boolean
}) {
  const { open } = React.useContext(SelectOpenContext)
  const gentle = useVelvetSpring("gentle")
  const { isStatic, motionStyle, sheenStyle, handlers } = useLiquidInteraction({
    disabled: disableMotion || Boolean(disabled),
    pressScale: 1.03,
    maxDrag: 7,
    dragFactor: 0.16,
    sheenSize: 120,
    sheenOpacity: 0.2,
  })

  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      disabled={disabled}
      render={isStatic ? undefined : <motion.button style={motionStyle} />}
      onPointerEnter={(e) => {
        handlers.onPointerEnter(e)
        onPointerEnter?.(e)
      }}
      onPointerMove={(e) => {
        handlers.onPointerMove(e)
        onPointerMove?.(e)
      }}
      onPointerLeave={(e) => {
        handlers.onPointerLeave()
        onPointerLeave?.(e)
      }}
      onPointerDown={(e) => {
        handlers.onPointerDown(e)
        onPointerDown?.(e)
      }}
      className={cn(
        "relative flex w-fit cursor-pointer items-center justify-between gap-1.5 overflow-hidden rounded-3xl border border-transparent bg-input/55 px-3 py-2 text-sm whitespace-nowrap backdrop-blur-md transition-[color,box-shadow,background-color,border-color] duration-200 outline-none select-none hover:bg-input/70 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-placeholder:text-muted-foreground data-[size=default]:h-9 data-[size=sm]:h-8 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {!isStatic ? (
        <motion.span
          aria-hidden="true"
          style={sheenStyle}
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
        />
      ) : null}
      <span className="relative z-10 flex flex-1 items-center justify-between gap-1.5">
        {children}
        <SelectPrimitive.Icon
          render={
            <motion.span
              animate={{ rotate: open ? 180 : 0 }}
              transition={isStatic ? { duration: 0 } : gentle}
              className="inline-flex items-center justify-center"
            >
              <ChevronDownIcon className="pointer-events-none size-4 text-muted-foreground" />
            </motion.span>
          }
        />
      </span>
    </SelectPrimitive.Trigger>
  )
}

function SelectPresenceBody({
  open,
  className,
  children,
  side,
  sideOffset,
  align,
  alignOffset,
  alignItemWithTrigger,
  isStatic,
  ...props
}: SelectPrimitive.Popup.Props &
  Pick<
    SelectPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset" | "alignItemWithTrigger"
  > & {
    open: boolean
    isStatic: boolean
  }) {
  const { timeScale } = useVelvetMotion()
  const gentle = useVelvetSpring("gentle")
  const exitTransition = useVelvetTransition({
    duration: 0.16,
    ease: velvetEase,
  })
  const layoutId = React.useId()
  const [activeId, setActiveId] = React.useState<string | null>(null)
  const [popupSettled, setPopupSettled] = React.useState(false)
  const latchedSideRef = React.useRef<VelvetSide>(normalizeSide(side))

  React.useEffect(() => {
    if (isStatic) return
    const timer = setTimeout(
      () => setPopupSettled(true),
      Math.round(320 / Math.max(0.25, timeScale))
    )
    return () => clearTimeout(timer)
  }, [isStatic, timeScale])

  return (
    <SelectPrimitive.Positioner
      render={<motion.div layoutRoot />}
      side={side}
      sideOffset={sideOffset}
      align={align}
      alignOffset={alignOffset}
      alignItemWithTrigger={alignItemWithTrigger}
      collisionPadding={12}
      className="isolate z-50"
    >
      <LayoutGroup id={`select-group-${layoutId}`} inherit={false}>
        <SelectHoverContext.Provider
          value={{
            layoutId,
            activeId: open ? activeId : null,
            setActiveId,
            isStatic,
          }}
        >
          <SelectPrimitive.Popup
            data-slot="select-content"
            data-align-trigger={alignItemWithTrigger}
            onPointerLeave={() => setActiveId(null)}
            render={(popupProps, popupState) => {
              if (open && popupState.side !== "none") {
                latchedSideRef.current = normalizeSide(popupState.side)
              }
              const resolvedSide = latchedSideRef.current
              const droplet = getDropletMotion(resolvedSide)

              return (
                <motion.div
                  key={resolvedSide}
                  {...(popupProps as React.ComponentProps<typeof motion.div>)}
                  style={{
                    ...popupProps.style,
                    transformOrigin: `var(--transform-origin, ${droplet.origin})`,
                  }}
                  initial={isStatic ? false : droplet.initial}
                  animate={droplet.animate}
                  onAnimationComplete={() => setPopupSettled(true)}
                  exit={
                    isStatic
                      ? undefined
                      : {
                          ...droplet.exit,
                          transition: exitTransition,
                        }
                  }
                  transition={isStatic ? { duration: 0 } : gentle}
                />
              )
            }}
            className={cn(
              "relative isolate z-50 max-h-(--available-height) w-max min-w-[max(var(--anchor-width),9rem)] max-w-[min(24rem,var(--available-width))] origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-3xl bg-popover/82 text-popover-foreground shadow-[0_18px_44px_-10px_rgba(0,0,0,0.22)] ring-1 ring-foreground/8 backdrop-blur-2xl outline-none dark:bg-popover/78 dark:ring-white/12",
              className
            )}
            {...props}
          >
            <VelvetLayoutGuard locked={!isStatic && !popupSettled}>
              <SelectScrollUpButton />
              <SelectPrimitive.List>{children}</SelectPrimitive.List>
              <SelectScrollDownButton />
            </VelvetLayoutGuard>
          </SelectPrimitive.Popup>
        </SelectHoverContext.Provider>
      </LayoutGroup>
    </SelectPrimitive.Positioner>
  )
}

function SelectContent({
  className,
  children,
  side = "bottom",
  sideOffset = 6,
  align = "center",
  alignOffset = 0,
  alignItemWithTrigger = false,
  disableMotion = false,
  ...props
}: SelectPrimitive.Popup.Props &
  Pick<
    SelectPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset" | "alignItemWithTrigger"
  > & {
    disableMotion?: boolean
  }) {
  const { open } = React.useContext(SelectOpenContext)
  const { disabled: globalDisabled } = useVelvetMotion()
  const isStatic = disableMotion || globalDisabled

  return (
    <SelectPrimitive.Portal>
      <AnimatePresence>
        {open ? (
          <SelectPresenceBody
            key="select-positioner"
            open={open}
            className={className}
            side={side}
            sideOffset={sideOffset}
            align={align}
            alignOffset={alignOffset}
            alignItemWithTrigger={alignItemWithTrigger}
            isStatic={isStatic}
            {...props}
          >
            {children}
          </SelectPresenceBody>
        ) : null}
      </AnimatePresence>
    </SelectPrimitive.Portal>
  )
}

function SelectLabel({
  className,
  ...props
}: SelectPrimitive.GroupLabel.Props) {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-label"
      className={cn("px-3 py-2 text-xs font-medium text-muted-foreground", className)}
      {...props}
    />
  )
}

function SelectItem({
  className,
  children,
  onPointerMove,
  onFocus,
  ...props
}: SelectPrimitive.Item.Props) {
  const itemId = React.useId()
  const { layoutId, activeId, setActiveId, isStatic } =
    React.useContext(SelectHoverContext)
  const layoutEnabled = useVelvetLayoutEnabled(isStatic)
  const gentle = useVelvetSpring("gentle")
  const isActive = activeId === itemId

  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      onPointerMove={(e) => {
        if (!isTouchPointer(e)) {
          setActiveId(itemId)
        }
        onPointerMove?.(e)
      }}
      onFocus={(e) => {
        if (isFocusVisible(e.currentTarget)) {
          setActiveId(itemId)
        }
        onFocus?.(e)
      }}
      className={cn(
        "relative flex w-full cursor-default items-center gap-2.5 rounded-[21px] py-2 pr-8 pl-3 text-sm font-medium outline-hidden select-none focus:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {isActive ? (
        <motion.span
          layoutId={layoutEnabled ? `select-pill-${layoutId}` : undefined}
          transition={isStatic ? { duration: 0 } : gentle}
          className="pointer-events-none absolute inset-0 rounded-[21px] bg-accent/90"
        />
      ) : null}
      <SelectPrimitive.ItemText className="relative z-10 flex flex-1 shrink-0 items-center gap-2 whitespace-nowrap">
        {children}
      </SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator
        render={
          <motion.span
            initial={isStatic ? false : { opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={isStatic ? { duration: 0 } : gentle}
            className="pointer-events-none absolute right-2.5 z-10 flex size-4 items-center justify-center"
          />
        }
      >
        <CheckIcon className="pointer-events-none" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}

function SelectSeparator({
  className,
  ...props
}: SelectPrimitive.Separator.Props) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn(
        "pointer-events-none -mx-1.5 my-1.5 h-px bg-border/50",
        className
      )}
      {...props}
    />
  )
}

function SelectScrollUpButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollUpArrow>) {
  return (
    <SelectPrimitive.ScrollUpArrow
      data-slot="select-scroll-up-button"
      className={cn(
        "top-0 z-10 flex w-full cursor-default items-center justify-center bg-popover/80 py-1 backdrop-blur-md [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <ChevronUpIcon />
    </SelectPrimitive.ScrollUpArrow>
  )
}

function SelectScrollDownButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownArrow>) {
  return (
    <SelectPrimitive.ScrollDownArrow
      data-slot="select-scroll-down-button"
      className={cn(
        "bottom-0 z-10 flex w-full cursor-default items-center justify-center bg-popover/80 py-1 backdrop-blur-md [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <ChevronDownIcon />
    </SelectPrimitive.ScrollDownArrow>
  )
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
