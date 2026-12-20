"use client"

import * as React from "react"
import { Combobox as ComboboxPrimitive } from "@base-ui/react"
import { CheckIcon, ChevronDownIcon, XIcon } from "lucide-react"
import { AnimatePresence, LayoutGroup, motion } from "motion/react"

import {
  VelvetLayoutGuard,
  getDropletMotion,
  isTouchPointer,
  useVelvetLayoutEnabled,
  useVelvetMotion,
  useVelvetSpring,
  useVelvetTransition,
  velvetEase,
  type VelvetSide,
} from "@/lib/motion"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"

interface ComboboxOpenContextValue {
  open: boolean
}

const ComboboxOpenContext = React.createContext<ComboboxOpenContextValue>({
  open: false,
})

interface ComboboxHoverContextValue {
  layoutId: string
  activeId: string | null
  setActiveId: (id: string | null) => void
  isStatic: boolean
}

const ComboboxHoverContext = React.createContext<ComboboxHoverContextValue>({
  layoutId: "combobox-hover",
  activeId: null,
  setActiveId: () => {},
  isStatic: false,
})

function normalizeSide(
  side?: ComboboxPrimitive.Positioner.Props["side"]
): VelvetSide {
  if (side === "top" || side === "bottom" || side === "left" || side === "right") {
    return side
  }
  if (side === "inline-start") return "left"
  if (side === "inline-end") return "right"
  return "bottom"
}

function Combobox<Value, Multiple extends boolean | undefined = false>({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  ...props
}: ComboboxPrimitive.Root.Props<Value, Multiple>) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : uncontrolledOpen

  return (
    <ComboboxOpenContext.Provider value={{ open }}>
      <ComboboxPrimitive.Root
        open={open}
        onOpenChange={(nextOpen, details) => {
          if (!isControlled) setUncontrolledOpen(nextOpen)
          onOpenChange?.(nextOpen, details)
        }}
        {...props}
      />
    </ComboboxOpenContext.Provider>
  )
}

function ComboboxValue({ ...props }: ComboboxPrimitive.Value.Props) {
  return <ComboboxPrimitive.Value data-slot="combobox-value" {...props} />
}

function ComboboxTrigger({
  className,
  children,
  ...props
}: ComboboxPrimitive.Trigger.Props) {
  const { open } = React.useContext(ComboboxOpenContext)
  const { disabled: globalDisabled } = useVelvetMotion()
  const gentle = useVelvetSpring("gentle")

  return (
    <ComboboxPrimitive.Trigger
      data-slot="combobox-trigger"
      className={cn("[&_svg:not([class*='size-'])]:size-4", className)}
      {...props}
    >
      {children}
      <motion.span
        animate={{ rotate: open ? 180 : 0 }}
        transition={globalDisabled ? { duration: 0 } : gentle}
        className="inline-flex items-center justify-center"
      >
        <ChevronDownIcon className="pointer-events-none size-4 text-muted-foreground" />
      </motion.span>
    </ComboboxPrimitive.Trigger>
  )
}

function ComboboxClear({ className, ...props }: ComboboxPrimitive.Clear.Props) {
  return (
    <ComboboxPrimitive.Clear
      data-slot="combobox-clear"
      aria-label="Clear"
      render={<InputGroupButton variant="ghost" size="icon-xs" />}
      className={cn(className)}
      {...props}
    >
      <XIcon className="pointer-events-none" />
    </ComboboxPrimitive.Clear>
  )
}

function ComboboxInput({
  className,
  children,
  disabled = false,
  showTrigger = true,
  showClear = false,
  ...props
}: ComboboxPrimitive.Input.Props & {
  showTrigger?: boolean
  showClear?: boolean
}) {
  return (
    <ComboboxPrimitive.InputGroup
      data-slot="combobox-input-row"
      className={cn("flex w-auto items-center gap-2", className)}
    >
      <InputGroup className="min-w-0 flex-1">
        <ComboboxPrimitive.Input
          render={<InputGroupInput disabled={disabled} />}
          {...props}
        />
        {showClear ? (
          <InputGroupAddon align="inline-end">
            <ComboboxClear disabled={disabled} />
          </InputGroupAddon>
        ) : null}
        {children}
      </InputGroup>
      {showTrigger ? (
        <ComboboxPrimitive.Trigger
          data-slot="combobox-trigger"
          disabled={disabled}
          render={<Button variant="outline" size="icon" />}
          className="shrink-0"
        >
          <ComboboxChevron />
        </ComboboxPrimitive.Trigger>
      ) : null}
    </ComboboxPrimitive.InputGroup>
  )
}

function ComboboxChevron() {
  const { open } = React.useContext(ComboboxOpenContext)
  const { disabled: globalDisabled } = useVelvetMotion()
  const gentle = useVelvetSpring("gentle")

  return (
    <motion.span
      animate={{ rotate: open ? 180 : 0 }}
      transition={globalDisabled ? { duration: 0 } : gentle}
      className="inline-flex items-center justify-center"
    >
      <ChevronDownIcon className="pointer-events-none size-4 text-muted-foreground" />
    </motion.span>
  )
}

function ComboboxPresenceBody({
  open,
  className,
  side,
  sideOffset,
  align,
  alignOffset,
  anchor,
  isStatic,
  children,
  ...props
}: ComboboxPrimitive.Popup.Props &
  Pick<
    ComboboxPrimitive.Positioner.Props,
    "side" | "align" | "sideOffset" | "alignOffset" | "anchor"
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
  const droplet = getDropletMotion(normalizeSide(side))

  React.useEffect(() => {
    if (isStatic) return
    const timer = setTimeout(
      () => setPopupSettled(true),
      Math.round(320 / Math.max(0.25, timeScale))
    )
    return () => clearTimeout(timer)
  }, [isStatic, timeScale])

  return (
    <ComboboxPrimitive.Positioner
      side={side}
      sideOffset={sideOffset}
      align={align}
      alignOffset={alignOffset}
      anchor={anchor}
      className="isolate z-50"
    >
      <LayoutGroup id={`combobox-group-${layoutId}`} inherit={false}>
        <ComboboxHoverContext.Provider
          value={{
            layoutId,
            activeId: open ? activeId : null,
            setActiveId,
            isStatic,
          }}
        >
          <ComboboxPrimitive.Popup
            data-slot="combobox-content"
            data-chips={!!anchor}
            onPointerLeave={() => setActiveId(null)}
            render={
              <motion.div
                layoutRoot
                style={{ transformOrigin: droplet.origin }}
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
            }
            className={cn(
              "group/combobox-content relative max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) min-w-(--anchor-width) origin-(--transform-origin) overflow-hidden rounded-3xl bg-popover/82 text-popover-foreground shadow-[0_18px_44px_-10px_rgba(0,0,0,0.22)] ring-1 ring-foreground/8 backdrop-blur-2xl *:data-[slot=input-group]:m-1.5 *:data-[slot=input-group]:mb-0 *:data-[slot=input-group]:h-8 *:data-[slot=input-group]:border-input/30 *:data-[slot=input-group]:bg-input/50 *:data-[slot=input-group]:shadow-none dark:bg-popover/78 dark:ring-white/12",
              className
            )}
            {...props}
          >
            <VelvetLayoutGuard locked={!isStatic && !popupSettled}>
              {children}
            </VelvetLayoutGuard>
          </ComboboxPrimitive.Popup>
        </ComboboxHoverContext.Provider>
      </LayoutGroup>
    </ComboboxPrimitive.Positioner>
  )
}

function ComboboxContent({
  className,
  side = "bottom",
  sideOffset = 6,
  align = "start",
  alignOffset = 0,
  anchor,
  disableMotion = false,
  children,
  ...props
}: ComboboxPrimitive.Popup.Props &
  Pick<
    ComboboxPrimitive.Positioner.Props,
    "side" | "align" | "sideOffset" | "alignOffset" | "anchor"
  > & {
    disableMotion?: boolean
  }) {
  const { open } = React.useContext(ComboboxOpenContext)
  const { disabled: globalDisabled } = useVelvetMotion()
  const isStatic = disableMotion || globalDisabled

  return (
    <ComboboxPrimitive.Portal keepMounted>
      <AnimatePresence>
        {open ? (
          <ComboboxPresenceBody
            key="combobox-positioner"
            open={open}
            className={className}
            side={side}
            sideOffset={sideOffset}
            align={align}
            alignOffset={alignOffset}
            anchor={anchor}
            isStatic={isStatic}
            {...props}
          >
            {children}
          </ComboboxPresenceBody>
        ) : null}
      </AnimatePresence>
    </ComboboxPrimitive.Portal>
  )
}

function ComboboxList({ className, ...props }: ComboboxPrimitive.List.Props) {
  return (
    <ComboboxPrimitive.List
      data-slot="combobox-list"
      className={cn(
        "no-scrollbar max-h-[min(calc(--spacing(72)---spacing(9)),calc(var(--available-height)---spacing(9)))] scroll-py-1.5 overflow-y-auto overscroll-contain p-1.5 data-empty:p-0",
        className
      )}
      {...props}
    />
  )
}

function ComboboxItem({
  className,
  children,
  onPointerMove,
  ...props
}: ComboboxPrimitive.Item.Props) {
  const itemId = React.useId()
  const { layoutId, activeId, setActiveId, isStatic } =
    React.useContext(ComboboxHoverContext)
  const layoutEnabled = useVelvetLayoutEnabled(isStatic)
  const gentle = useVelvetSpring("gentle")
  const isActive = activeId === itemId

  return (
    <ComboboxPrimitive.Item
      data-slot="combobox-item"
      onPointerMove={(e) => {
        if (!isTouchPointer(e)) {
          setActiveId(itemId)
        }
        onPointerMove?.(e)
      }}
      className={cn(
        "relative flex w-full cursor-default items-center gap-2.5 rounded-[15px] py-2 pr-8 pl-3 text-sm font-medium whitespace-nowrap outline-hidden select-none data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {isActive ? (
        <motion.span
          layoutId={layoutEnabled ? `combobox-pill-${layoutId}` : undefined}
          transition={isStatic ? { duration: 0 } : gentle}
          className="pointer-events-none absolute inset-0 rounded-[15px] bg-accent/90"
        />
      ) : null}
      <span className="relative z-10 flex flex-1 items-center gap-2">
        {children}
      </span>
      <ComboboxPrimitive.ItemIndicator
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
      </ComboboxPrimitive.ItemIndicator>
    </ComboboxPrimitive.Item>
  )
}

function ComboboxGroup({ className, ...props }: ComboboxPrimitive.Group.Props) {
  return (
    <ComboboxPrimitive.Group
      data-slot="combobox-group"
      className={cn(className)}
      {...props}
    />
  )
}

function ComboboxLabel({
  className,
  ...props
}: ComboboxPrimitive.GroupLabel.Props) {
  return (
    <ComboboxPrimitive.GroupLabel
      data-slot="combobox-label"
      className={cn("px-3 py-2 text-xs font-medium text-muted-foreground", className)}
      {...props}
    />
  )
}

function ComboboxCollection({ ...props }: ComboboxPrimitive.Collection.Props) {
  return (
    <ComboboxPrimitive.Collection data-slot="combobox-collection" {...props} />
  )
}

function ComboboxEmpty({ className, ...props }: ComboboxPrimitive.Empty.Props) {
  return (
    <ComboboxPrimitive.Empty
      data-slot="combobox-empty"
      className={cn(
        "hidden w-full justify-center py-4 text-center text-sm text-muted-foreground group-data-empty/combobox-content:flex",
        className
      )}
      {...props}
    />
  )
}

function ComboboxSeparator({
  className,
  ...props
}: ComboboxPrimitive.Separator.Props) {
  return (
    <ComboboxPrimitive.Separator
      data-slot="combobox-separator"
      className={cn("-mx-1.5 my-1.5 h-px bg-border/50", className)}
      {...props}
    />
  )
}

function ComboboxChips({
  className,
  ...props
}: React.ComponentPropsWithRef<typeof ComboboxPrimitive.Chips> &
  ComboboxPrimitive.Chips.Props) {
  return (
    <ComboboxPrimitive.Chips
      data-slot="combobox-chips"
      className={cn(
        "flex min-h-9 flex-wrap items-center gap-1.5 rounded-3xl border border-transparent bg-input/50 bg-clip-padding px-3 py-1.5 text-sm backdrop-blur-md transition-[color,box-shadow,background-color] focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30 has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/20 has-data-[slot=combobox-chip]:px-1.5 dark:has-aria-invalid:border-destructive/50 dark:has-aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

function ComboboxChip({
  className,
  children,
  showRemove = true,
  ...props
}: ComboboxPrimitive.Chip.Props & {
  showRemove?: boolean
}) {
  const { disabled: globalDisabled } = useVelvetMotion()
  const layoutEnabled = useVelvetLayoutEnabled(globalDisabled)
  const gentle = useVelvetSpring("gentle")

  return (
    <ComboboxPrimitive.Chip
      data-slot="combobox-chip"
      render={
        globalDisabled ? undefined : (
          <motion.div
            layout={layoutEnabled}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={gentle}
          />
        )
      }
      className={cn(
        "flex h-[calc(--spacing(5.5))] w-fit items-center justify-center gap-1 rounded-3xl bg-input px-2 text-xs font-medium whitespace-nowrap text-foreground has-disabled:pointer-events-none has-disabled:cursor-not-allowed has-disabled:opacity-50 has-data-[slot=combobox-chip-remove]:pr-0 dark:bg-input/60",
        className
      )}
      {...props}
    >
      {children}
      {showRemove && (
        <ComboboxPrimitive.ChipRemove
          render={<Button variant="ghost" size="icon-xs" />}
          className="-ml-1 opacity-50 hover:opacity-100"
          data-slot="combobox-chip-remove"
        >
          <XIcon className="pointer-events-none" />
        </ComboboxPrimitive.ChipRemove>
      )}
    </ComboboxPrimitive.Chip>
  )
}

function ComboboxChipsInput({
  className,
  ...props
}: ComboboxPrimitive.Input.Props) {
  return (
    <ComboboxPrimitive.Input
      data-slot="combobox-chip-input"
      className={cn("min-w-16 flex-1 outline-none", className)}
      {...props}
    />
  )
}

function useComboboxAnchor() {
  return React.useRef<HTMLDivElement | null>(null)
}

export {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxGroup,
  ComboboxLabel,
  ComboboxCollection,
  ComboboxEmpty,
  ComboboxSeparator,
  ComboboxChips,
  ComboboxChip,
  ComboboxChipsInput,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
}
