"use client"

import * as React from "react"
import { ContextMenu as ContextMenuPrimitive } from "@base-ui/react/context-menu"
import { CheckIcon, ChevronRightIcon } from "lucide-react"
import { AnimatePresence, LayoutGroup, motion } from "motion/react"

import {
  VelvetLayoutGuard,
  isFocusVisible,
  isTouchPointer,
  useVelvetLayoutEnabled,
  useVelvetMotion,
  useVelvetSpring,
  useVelvetTransition,
  velvetEase,
} from "@/lib/motion"
import { cn } from "@/lib/utils"

interface ContextMenuOpenContextValue {
  open: boolean
}

const ContextMenuOpenContext = React.createContext<ContextMenuOpenContextValue>(
  { open: false }
)

interface ContextMenuHoverContextValue {
  layoutId: string
  activeId: string | null
  setActiveId: (id: string | null) => void
  isStatic: boolean
}

const ContextMenuHoverContext =
  React.createContext<ContextMenuHoverContextValue>({
    layoutId: "context-menu-hover",
    activeId: null,
    setActiveId: () => {},
    isStatic: false,
  })

function ContextMenu({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  ...props
}: ContextMenuPrimitive.Root.Props) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : uncontrolledOpen

  return (
    <ContextMenuOpenContext.Provider value={{ open }}>
      <ContextMenuPrimitive.Root
        data-slot="context-menu"
        open={open}
        onOpenChange={(nextOpen, details) => {
          if (!isControlled) setUncontrolledOpen(nextOpen)
          onOpenChange?.(nextOpen, details)
        }}
        {...props}
      />
    </ContextMenuOpenContext.Provider>
  )
}

function ContextMenuPortal({ ...props }: ContextMenuPrimitive.Portal.Props) {
  return (
    <ContextMenuPrimitive.Portal data-slot="context-menu-portal" {...props} />
  )
}

function ContextMenuTrigger({
  className,
  ...props
}: ContextMenuPrimitive.Trigger.Props) {
  return (
    <ContextMenuPrimitive.Trigger
      data-slot="context-menu-trigger"
      className={cn("select-none", className)}
      {...props}
    />
  )
}

function ContextMenuPresenceBody({
  open,
  className,
  align,
  alignOffset,
  side,
  sideOffset,
  isStatic,
  children,
  ...props
}: ContextMenuPrimitive.Popup.Props &
  Pick<
    ContextMenuPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset"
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

  React.useEffect(() => {
    if (isStatic) return
    const timer = setTimeout(
      () => setPopupSettled(true),
      Math.round(300 / Math.max(0.25, timeScale))
    )
    return () => clearTimeout(timer)
  }, [isStatic, timeScale])

  return (
    <ContextMenuPrimitive.Positioner
      render={<motion.div layoutRoot />}
      className="isolate z-50 outline-none"
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
    >
      <LayoutGroup id={`context-menu-group-${layoutId}`} inherit={false}>
        <ContextMenuHoverContext.Provider
          value={{
            layoutId,
            activeId: open ? activeId : null,
            setActiveId,
            isStatic,
          }}
        >
          <ContextMenuPrimitive.Popup
            data-slot="context-menu-content"
            onPointerLeave={() => setActiveId(null)}
            render={
              <motion.div
                layoutScroll
                initial={
                  isStatic
                    ? false
                    : { opacity: 0, scale: 0.92, filter: "blur(5px)" }
                }
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                onAnimationComplete={() => setPopupSettled(true)}
                exit={
                  isStatic
                    ? undefined
                    : {
                        opacity: 0,
                        scale: 0.94,
                        filter: "blur(4px)",
                        transition: exitTransition,
                      }
                }
                transition={isStatic ? { duration: 0 } : gentle}
              />
            }
            className={cn(
              "z-50 max-h-(--available-height) w-max min-w-48 max-w-[min(24rem,var(--available-width))] origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-3xl bg-popover/82 p-1.5 text-popover-foreground shadow-[0_18px_44px_-10px_rgba(0,0,0,0.22)] ring-1 ring-foreground/8 backdrop-blur-2xl outline-none dark:bg-popover/78 dark:ring-white/12",
              className
            )}
            {...props}
          >
            <VelvetLayoutGuard locked={!isStatic && !popupSettled}>
              {children}
            </VelvetLayoutGuard>
          </ContextMenuPrimitive.Popup>
        </ContextMenuHoverContext.Provider>
      </LayoutGroup>
    </ContextMenuPrimitive.Positioner>
  )
}

function ContextMenuContent({
  className,
  align = "start",
  alignOffset = 4,
  side = "right",
  sideOffset = 0,
  disableMotion = false,
  children,
  ...props
}: ContextMenuPrimitive.Popup.Props &
  Pick<
    ContextMenuPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset"
  > & {
    disableMotion?: boolean
  }) {
  const { open } = React.useContext(ContextMenuOpenContext)
  const { disabled: globalDisabled } = useVelvetMotion()
  const isStatic = disableMotion || globalDisabled

  return (
    <ContextMenuPrimitive.Portal keepMounted>
      <AnimatePresence>
        {open ? (
          <ContextMenuPresenceBody
            key="context-menu-positioner"
            open={open}
            className={className}
            align={align}
            alignOffset={alignOffset}
            side={side}
            sideOffset={sideOffset}
            isStatic={isStatic}
            {...props}
          >
            {children}
          </ContextMenuPresenceBody>
        ) : null}
      </AnimatePresence>
    </ContextMenuPrimitive.Portal>
  )
}

function ContextMenuGroup({ ...props }: ContextMenuPrimitive.Group.Props) {
  return (
    <ContextMenuPrimitive.Group data-slot="context-menu-group" {...props} />
  )
}

function ContextMenuLabel({
  className,
  inset,
  ...props
}: ContextMenuPrimitive.GroupLabel.Props & {
  inset?: boolean
}) {
  return (
    <ContextMenuPrimitive.GroupLabel
      data-slot="context-menu-label"
      data-inset={inset}
      className={cn(
        "px-3 py-2 text-xs font-medium whitespace-nowrap text-muted-foreground data-inset:pl-9.5",
        className
      )}
      {...props}
    />
  )
}

function ContextHighlightPill({
  active,
  destructive = false,
}: {
  active: boolean
  destructive?: boolean
}) {
  const { layoutId, isStatic } = React.useContext(ContextMenuHoverContext)
  const layoutEnabled = useVelvetLayoutEnabled(isStatic)
  const gentle = useVelvetSpring("gentle")

  if (!active) return null

  return (
    <motion.span
      layoutId={layoutEnabled ? `context-pill-${layoutId}` : undefined}
      transition={isStatic ? { duration: 0 } : gentle}
      className={cn(
        "pointer-events-none absolute inset-0 rounded-[15px]",
        destructive
          ? "bg-destructive/12 dark:bg-destructive/22"
          : "bg-accent/90"
      )}
    />
  )
}

function ContextMenuItem({
  className,
  inset,
  variant = "default",
  children,
  onPointerMove,
  onFocus,
  ...props
}: ContextMenuPrimitive.Item.Props & {
  inset?: boolean
  variant?: "default" | "destructive"
}) {
  const itemId = React.useId()
  const { activeId, setActiveId } = React.useContext(ContextMenuHoverContext)
  const isActive = activeId === itemId

  return (
    <ContextMenuPrimitive.Item
      data-slot="context-menu-item"
      data-inset={inset}
      data-variant={variant}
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
        "group/context-menu-item relative flex cursor-default items-center gap-2.5 rounded-[15px] px-3 py-2 text-sm font-medium whitespace-nowrap outline-hidden select-none focus:text-accent-foreground data-inset:pl-9.5 data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:text-destructive data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 data-[variant=destructive]:*:[svg]:text-destructive",
        className
      )}
      {...props}
    >
      <ContextHighlightPill
        active={isActive}
        destructive={variant === "destructive"}
      />
      <span className="relative z-10 flex w-full items-center gap-2.5">
        {children}
      </span>
    </ContextMenuPrimitive.Item>
  )
}

function ContextMenuSub({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  ...props
}: ContextMenuPrimitive.SubmenuRoot.Props) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : uncontrolledOpen

  return (
    <ContextMenuOpenContext.Provider value={{ open }}>
      <ContextMenuPrimitive.SubmenuRoot
        data-slot="context-menu-sub"
        open={open}
        onOpenChange={(nextOpen, details) => {
          if (!isControlled) setUncontrolledOpen(nextOpen)
          onOpenChange?.(nextOpen, details)
        }}
        {...props}
      />
    </ContextMenuOpenContext.Provider>
  )
}

function ContextMenuSubTrigger({
  className,
  inset,
  children,
  onPointerMove,
  onFocus,
  ...props
}: ContextMenuPrimitive.SubmenuTrigger.Props & {
  inset?: boolean
}) {
  const itemId = React.useId()
  const { activeId, setActiveId } = React.useContext(ContextMenuHoverContext)
  const isActive = activeId === itemId

  return (
    <ContextMenuPrimitive.SubmenuTrigger
      data-slot="context-menu-sub-trigger"
      data-inset={inset}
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
        "relative flex cursor-default items-center rounded-[15px] px-3 py-2 text-sm font-medium whitespace-nowrap outline-hidden select-none focus:text-accent-foreground data-inset:pl-9.5 data-open:bg-accent/70 data-open:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <ContextHighlightPill active={isActive} />
      <span className="relative z-10 flex w-full items-center gap-2">
        {children}
        <ChevronRightIcon className="ml-auto" />
      </span>
    </ContextMenuPrimitive.SubmenuTrigger>
  )
}

function ContextMenuSubContent({
  ...props
}: React.ComponentProps<typeof ContextMenuContent>) {
  return (
    <ContextMenuContent
      data-slot="context-menu-sub-content"
      side="right"
      sideOffset={4}
      {...props}
    />
  )
}

function ContextMenuCheckboxItem({
  className,
  children,
  checked,
  inset,
  onPointerMove,
  onFocus,
  ...props
}: ContextMenuPrimitive.CheckboxItem.Props & {
  inset?: boolean
}) {
  const itemId = React.useId()
  const { activeId, setActiveId } = React.useContext(ContextMenuHoverContext)
  const isActive = activeId === itemId

  return (
    <ContextMenuPrimitive.CheckboxItem
      data-slot="context-menu-checkbox-item"
      data-inset={inset}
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
        "relative flex cursor-default items-center gap-2.5 rounded-[15px] py-2 pr-8 pl-3 text-sm font-medium whitespace-nowrap outline-hidden select-none focus:text-accent-foreground data-inset:pl-9.5 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      checked={checked}
      {...props}
    >
      <ContextHighlightPill active={isActive} />
      <span className="pointer-events-none absolute right-2.5 z-10">
        <ContextMenuPrimitive.CheckboxItemIndicator>
          <CheckIcon />
        </ContextMenuPrimitive.CheckboxItemIndicator>
      </span>
      <span className="relative z-10 flex w-full items-center gap-2.5">
        {children}
      </span>
    </ContextMenuPrimitive.CheckboxItem>
  )
}

function ContextMenuRadioGroup({
  ...props
}: ContextMenuPrimitive.RadioGroup.Props) {
  return (
    <ContextMenuPrimitive.RadioGroup
      data-slot="context-menu-radio-group"
      {...props}
    />
  )
}

function ContextMenuRadioItem({
  className,
  children,
  inset,
  onPointerMove,
  onFocus,
  ...props
}: ContextMenuPrimitive.RadioItem.Props & {
  inset?: boolean
}) {
  const itemId = React.useId()
  const { activeId, setActiveId } = React.useContext(ContextMenuHoverContext)
  const isActive = activeId === itemId

  return (
    <ContextMenuPrimitive.RadioItem
      data-slot="context-menu-radio-item"
      data-inset={inset}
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
        "relative flex cursor-default items-center gap-2.5 rounded-[15px] py-2 pr-8 pl-3 text-sm font-medium whitespace-nowrap outline-hidden select-none focus:text-accent-foreground data-inset:pl-9.5 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <ContextHighlightPill active={isActive} />
      <span className="pointer-events-none absolute right-2.5 z-10">
        <ContextMenuPrimitive.RadioItemIndicator>
          <CheckIcon />
        </ContextMenuPrimitive.RadioItemIndicator>
      </span>
      <span className="relative z-10 flex w-full items-center gap-2.5">
        {children}
      </span>
    </ContextMenuPrimitive.RadioItem>
  )
}

function ContextMenuSeparator({
  className,
  ...props
}: ContextMenuPrimitive.Separator.Props) {
  return (
    <ContextMenuPrimitive.Separator
      data-slot="context-menu-separator"
      className={cn("-mx-1.5 my-1.5 h-px bg-border/50", className)}
      {...props}
    />
  )
}

function ContextMenuShortcut({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="context-menu-shortcut"
      className={cn(
        "ml-auto shrink-0 pl-4 text-xs tracking-widest whitespace-nowrap text-muted-foreground group-focus/context-menu-item:text-accent-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuGroup,
  ContextMenuPortal,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuRadioGroup,
}
