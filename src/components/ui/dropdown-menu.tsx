"use client"

import * as React from "react"
import { Menu as MenuPrimitive } from "@base-ui/react/menu"
import { CheckIcon, ChevronRightIcon } from "lucide-react"
import { AnimatePresence, LayoutGroup, motion } from "motion/react"

import {
  VelvetLayoutGuard,
  getDropletMotion,
  isFocusVisible,
  isTouchPointer,
  useVelvetLayoutEnabled,
  useVelvetMotion,
  useVelvetSpring,
  useVelvetTransition,
  velvetEase,
  type VelvetSide,
} from "@/lib/motion"
import { cn } from "@/lib/utils"

interface MenuOpenContextValue {
  open: boolean
}

const MenuOpenContext = React.createContext<MenuOpenContextValue>({
  open: false,
})

interface MenuHoverContextValue {
  layoutId: string
  activeId: string | null
  setActiveId: (id: string | null) => void
  isStatic: boolean
}

const MenuHoverContext = React.createContext<MenuHoverContextValue>({
  layoutId: "menu-hover",
  activeId: null,
  setActiveId: () => {},
  isStatic: false,
})

function normalizeSide(
  side?: MenuPrimitive.Positioner.Props["side"]
): VelvetSide {
  if (side === "top" || side === "bottom" || side === "left" || side === "right") {
    return side
  }
  if (side === "inline-start") return "left"
  if (side === "inline-end") return "right"
  return "bottom"
}

function DropdownMenu({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  ...props
}: MenuPrimitive.Root.Props) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : uncontrolledOpen

  return (
    <MenuOpenContext.Provider value={{ open }}>
      <MenuPrimitive.Root
        data-slot="dropdown-menu"
        open={open}
        onOpenChange={(nextOpen, details) => {
          if (!isControlled) setUncontrolledOpen(nextOpen)
          onOpenChange?.(nextOpen, details)
        }}
        {...props}
      />
    </MenuOpenContext.Provider>
  )
}

function DropdownMenuPortal({ ...props }: MenuPrimitive.Portal.Props) {
  return <MenuPrimitive.Portal data-slot="dropdown-menu-portal" {...props} />
}

function DropdownMenuTrigger({ ...props }: MenuPrimitive.Trigger.Props) {
  return <MenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} />
}

function DropdownMenuPresenceBody({
  open,
  align,
  alignOffset,
  side,
  sideOffset,
  className,
  isStatic,
  children,
  ...props
}: MenuPrimitive.Popup.Props &
  Pick<
    MenuPrimitive.Positioner.Props,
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
    <MenuPrimitive.Positioner
      render={<motion.div layoutRoot />}
      className="isolate z-50 outline-none"
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
      collisionPadding={12}
    >
      <LayoutGroup id={`menu-group-${layoutId}`} inherit={false}>
        <MenuHoverContext.Provider
          value={{
            layoutId,
            activeId: open ? activeId : null,
            setActiveId,
            isStatic,
          }}
        >
          <MenuPrimitive.Popup
            data-slot="dropdown-menu-content"
            onPointerLeave={() => setActiveId(null)}
            render={
              <motion.div
                layoutScroll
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
              "z-50 max-h-(--available-height) w-max min-w-[max(var(--anchor-width),10rem)] max-w-[min(24rem,var(--available-width))] origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-3xl bg-popover/82 p-1.5 text-popover-foreground shadow-[0_18px_44px_-10px_rgba(0,0,0,0.22)] ring-1 ring-foreground/8 backdrop-blur-2xl outline-none dark:bg-popover/78 dark:ring-white/12",
              className
            )}
            {...props}
          >
            <VelvetLayoutGuard locked={!isStatic && !popupSettled}>
              {children}
            </VelvetLayoutGuard>
          </MenuPrimitive.Popup>
        </MenuHoverContext.Provider>
      </LayoutGroup>
    </MenuPrimitive.Positioner>
  )
}

function DropdownMenuContent({
  align = "start",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 6,
  className,
  disableMotion = false,
  children,
  ...props
}: MenuPrimitive.Popup.Props &
  Pick<
    MenuPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset"
  > & {
    disableMotion?: boolean
  }) {
  const { open } = React.useContext(MenuOpenContext)
  const { disabled: globalDisabled } = useVelvetMotion()
  const isStatic = disableMotion || globalDisabled

  return (
    <MenuPrimitive.Portal keepMounted>
      <AnimatePresence>
        {open ? (
          <DropdownMenuPresenceBody
            key="dropdown-positioner"
            open={open}
            align={align}
            alignOffset={alignOffset}
            side={side}
            sideOffset={sideOffset}
            className={className}
            isStatic={isStatic}
            {...props}
          >
            {children}
          </DropdownMenuPresenceBody>
        ) : null}
      </AnimatePresence>
    </MenuPrimitive.Portal>
  )
}

function DropdownMenuGroup({ ...props }: MenuPrimitive.Group.Props) {
  return <MenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />
}

function DropdownMenuLabel({
  className,
  inset,
  ...props
}: MenuPrimitive.GroupLabel.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.GroupLabel
      data-slot="dropdown-menu-label"
      data-inset={inset}
      className={cn(
        "px-3 py-2 text-xs font-medium whitespace-nowrap text-muted-foreground data-inset:pl-9.5",
        className
      )}
      {...props}
    />
  )
}

function MenuHighlightPill({
  active,
  destructive = false,
}: {
  active: boolean
  destructive?: boolean
}) {
  const { layoutId, isStatic } = React.useContext(MenuHoverContext)
  const layoutEnabled = useVelvetLayoutEnabled(isStatic)
  const gentle = useVelvetSpring("gentle")

  if (!active) return null

  return (
    <motion.span
      layoutId={layoutEnabled ? `menu-pill-${layoutId}` : undefined}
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

function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  children,
  onPointerMove,
  onFocus,
  ...props
}: MenuPrimitive.Item.Props & {
  inset?: boolean
  variant?: "default" | "destructive"
}) {
  const itemId = React.useId()
  const { activeId, setActiveId } = React.useContext(MenuHoverContext)
  const isActive = activeId === itemId

  return (
    <MenuPrimitive.Item
      data-slot="dropdown-menu-item"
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
        "group/dropdown-menu-item relative flex cursor-default items-center gap-2.5 rounded-[15px] px-3 py-2 text-sm font-medium whitespace-nowrap outline-hidden select-none focus:text-accent-foreground data-inset:pl-9.5 data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:text-destructive data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 data-[variant=destructive]:*:[svg]:text-destructive",
        className
      )}
      {...props}
    >
      <MenuHighlightPill
        active={isActive}
        destructive={variant === "destructive"}
      />
      <span className="relative z-10 flex w-full items-center gap-2.5">
        {children}
      </span>
    </MenuPrimitive.Item>
  )
}

function DropdownMenuSub({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  ...props
}: MenuPrimitive.SubmenuRoot.Props) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : uncontrolledOpen

  return (
    <MenuOpenContext.Provider value={{ open }}>
      <MenuPrimitive.SubmenuRoot
        data-slot="dropdown-menu-sub"
        open={open}
        onOpenChange={(nextOpen, details) => {
          if (!isControlled) setUncontrolledOpen(nextOpen)
          onOpenChange?.(nextOpen, details)
        }}
        {...props}
      />
    </MenuOpenContext.Provider>
  )
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  onPointerMove,
  onFocus,
  ...props
}: MenuPrimitive.SubmenuTrigger.Props & {
  inset?: boolean
}) {
  const itemId = React.useId()
  const { activeId, setActiveId } = React.useContext(MenuHoverContext)
  const isActive = activeId === itemId

  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot="dropdown-menu-sub-trigger"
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
        "relative flex cursor-default items-center gap-2 rounded-[15px] px-3 py-2 text-sm font-medium whitespace-nowrap outline-hidden select-none focus:text-accent-foreground data-inset:pl-9.5 data-popup-open:bg-accent/70 data-popup-open:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <MenuHighlightPill active={isActive} />
      <span className="relative z-10 flex w-full items-center gap-2">
        {children}
        <ChevronRightIcon className="ml-auto" />
      </span>
    </MenuPrimitive.SubmenuTrigger>
  )
}

function DropdownMenuSubContent({
  align = "start",
  alignOffset = -3,
  side = "right",
  sideOffset = 4,
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuContent>) {
  return (
    <DropdownMenuContent
      data-slot="dropdown-menu-sub-content"
      className={cn("w-max min-w-40", className)}
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
      {...props}
    />
  )
}

function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  inset,
  onPointerMove,
  onFocus,
  ...props
}: MenuPrimitive.CheckboxItem.Props & {
  inset?: boolean
}) {
  const itemId = React.useId()
  const { activeId, setActiveId } = React.useContext(MenuHoverContext)
  const isActive = activeId === itemId

  return (
    <MenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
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
      <MenuHighlightPill active={isActive} />
      <span
        className="pointer-events-none absolute right-2.5 z-10 flex items-center justify-center"
        data-slot="dropdown-menu-checkbox-item-indicator"
      >
        <MenuPrimitive.CheckboxItemIndicator>
          <CheckIcon />
        </MenuPrimitive.CheckboxItemIndicator>
      </span>
      <span className="relative z-10 flex w-full items-center gap-2.5">
        {children}
      </span>
    </MenuPrimitive.CheckboxItem>
  )
}

function DropdownMenuRadioGroup({ ...props }: MenuPrimitive.RadioGroup.Props) {
  return (
    <MenuPrimitive.RadioGroup
      data-slot="dropdown-menu-radio-group"
      {...props}
    />
  )
}

function DropdownMenuRadioItem({
  className,
  children,
  inset,
  closeOnClick = true,
  onPointerMove,
  onFocus,
  ...props
}: MenuPrimitive.RadioItem.Props & {
  inset?: boolean
}) {
  const itemId = React.useId()
  const { activeId, setActiveId } = React.useContext(MenuHoverContext)
  const isActive = activeId === itemId

  return (
    <MenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      data-inset={inset}
      closeOnClick={closeOnClick}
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
      <MenuHighlightPill active={isActive} />
      <span
        className="pointer-events-none absolute right-2.5 z-10 flex items-center justify-center"
        data-slot="dropdown-menu-radio-item-indicator"
      >
        <MenuPrimitive.RadioItemIndicator>
          <CheckIcon />
        </MenuPrimitive.RadioItemIndicator>
      </span>
      <span className="relative z-10 flex w-full items-center gap-2.5">
        {children}
      </span>
    </MenuPrimitive.RadioItem>
  )
}

function DropdownMenuSeparator({
  className,
  ...props
}: MenuPrimitive.Separator.Props) {
  return (
    <MenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn("-mx-1.5 my-1.5 h-px bg-border/50", className)}
      {...props}
    />
  )
}

function DropdownMenuShortcut({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn(
        "ml-auto shrink-0 pl-4 text-xs tracking-widest whitespace-nowrap text-muted-foreground group-focus/dropdown-menu-item:text-accent-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
}
