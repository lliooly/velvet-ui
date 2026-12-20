"use client"

import * as React from "react"
import { NavigationMenu as NavigationMenuPrimitive } from "@base-ui/react/navigation-menu"
import { cva } from "class-variance-authority"
import { ChevronDownIcon } from "lucide-react"
import { LayoutGroup, motion } from "motion/react"

import {
  isFocusVisible,
  isTouchPointer,
  useVelvetLayoutEnabled,
  useVelvetMotion,
  useVelvetSpring,
  VelvetLayoutGuard,
} from "@/lib/motion"
import { cn } from "@/lib/utils"

interface NavHoverContextValue {
  hoveredId: string | null
  setHoveredId: (id: string | null) => void
  layoutId: string
}

const NavHoverContext = React.createContext<NavHoverContextValue | null>(null)
const NavContentHoverContext =
  React.createContext<NavHoverContextValue | null>(null)

function NavigationMenu({
  align = "start",
  className,
  children,
  ...props
}: NavigationMenuPrimitive.Root.Props &
  Pick<NavigationMenuPrimitive.Positioner.Props, "align">) {
  const [hoveredId, setHoveredId] = React.useState<string | null>(null)
  const id = React.useId()
  const { timeScale, disabled } = useVelvetMotion()

  const hoverCtx = React.useMemo(
    () => ({
      hoveredId,
      setHoveredId,
      layoutId: `velvet-nav-${id}`,
    }),
    [hoveredId, id]
  )

  const durationMs = disabled ? 0 : Math.round(360 / Math.max(timeScale, 0.1))

  return (
    <LayoutGroup id={`velvet-nav-group-${id}`} inherit={false}>
      <NavHoverContext.Provider value={hoverCtx}>
        <NavigationMenuPrimitive.Root
          data-slot="navigation-menu"
          style={
            {
              "--velvet-nav-duration": `${durationMs}ms`,
            } as React.CSSProperties
          }
          className={cn(
            "group/navigation-menu relative flex max-w-max flex-1 items-center justify-center",
            className
          )}
          {...props}
        >
          {children}
          <NavigationMenuPositioner align={align} />
        </NavigationMenuPrimitive.Root>
      </NavHoverContext.Provider>
    </LayoutGroup>
  )
}

function NavigationMenuList({
  className,
  onPointerLeave,
  ...props
}: React.ComponentPropsWithRef<typeof NavigationMenuPrimitive.List>) {
  const hoverCtx = React.useContext(NavHoverContext)

  return (
    <NavigationMenuPrimitive.List
      data-slot="navigation-menu-list"
      onPointerLeave={(e) => {
        hoverCtx?.setHoveredId(null)
        onPointerLeave?.(e)
      }}
      className={cn(
        "group flex flex-1 list-none items-center justify-center gap-0.5",
        className
      )}
      {...props}
    />
  )
}

function NavigationMenuItem({
  className,
  ...props
}: React.ComponentPropsWithRef<typeof NavigationMenuPrimitive.Item>) {
  return (
    <NavigationMenuPrimitive.Item
      data-slot="navigation-menu-item"
      className={cn("relative", className)}
      {...props}
    />
  )
}

const navigationMenuTriggerStyle = cva(
  "group/navigation-menu-trigger relative inline-flex h-9 w-max shrink-0 cursor-pointer items-center justify-center rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition-[color] duration-200 outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-1 disabled:pointer-events-none disabled:opacity-50"
)

function NavigationMenuTrigger({
  className,
  children,
  onPointerMove,
  onFocus,
  ...props
}: NavigationMenuPrimitive.Trigger.Props) {
  const hoverCtx = React.useContext(NavHoverContext)
  const itemId = React.useId()
  const layoutEnabled = useVelvetLayoutEnabled()
  const gentle = useVelvetSpring("gentle")

  const isHighlighted = hoverCtx?.hoveredId === itemId

  return (
    <NavigationMenuPrimitive.Trigger
      data-slot="navigation-menu-trigger"
      onPointerMove={(e) => {
        if (!isTouchPointer(e)) {
          hoverCtx?.setHoveredId(itemId)
        }
        onPointerMove?.(e)
      }}
      onFocus={(e) => {
        if (isFocusVisible(e.currentTarget)) {
          hoverCtx?.setHoveredId(itemId)
        }
        onFocus?.(e)
      }}
      className={cn(
        navigationMenuTriggerStyle(),
        "group data-popup-open:text-foreground",
        className
      )}
      {...props}
    >
      {isHighlighted ? (
        <motion.span
          aria-hidden="true"
          layoutId={layoutEnabled ? hoverCtx?.layoutId : undefined}
          transition={gentle}
          className="pointer-events-none absolute inset-0 rounded-full bg-accent/90 ring-1 ring-border/70"
        />
      ) : null}
      <span className="relative z-10 inline-flex items-center">
        {children}
        <ChevronDownIcon
          className="relative top-px ml-1.5 size-3.5 text-muted-foreground transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-popup-open/navigation-menu-trigger:rotate-180 group-data-open/navigation-menu-trigger:rotate-180"
          aria-hidden="true"
        />
      </span>
    </NavigationMenuPrimitive.Trigger>
  )
}

function NavigationMenuContent({
  className,
  children,
  onPointerLeave,
  ...props
}: NavigationMenuPrimitive.Content.Props) {
  const [hoveredId, setHoveredId] = React.useState<string | null>(null)
  const contentId = React.useId()

  const contentHoverCtx = React.useMemo<NavHoverContextValue>(
    () => ({
      hoveredId,
      setHoveredId,
      layoutId: `velvet-nav-content-${contentId}`,
    }),
    [hoveredId, contentId]
  )

  return (
    <NavigationMenuPrimitive.Content
      data-slot="navigation-menu-content"
      onPointerLeave={(e) => {
        setHoveredId(null)
        onPointerLeave?.(e)
      }}
      className={cn(
        "h-full w-auto p-2.5 transition-[opacity,transform,translate] duration-[var(--velvet-nav-duration,360ms)] ease-[cubic-bezier(0.22,1,0.36,1)] data-ending-style:opacity-0 data-starting-style:opacity-0 data-ending-style:data-activation-direction=left:translate-x-[35%] data-ending-style:data-activation-direction=right:translate-x-[-35%] data-starting-style:data-activation-direction=left:translate-x-[-35%] data-starting-style:data-activation-direction=right:translate-x-[35%] **:data-[slot=navigation-menu-link]:focus:ring-0 **:data-[slot=navigation-menu-link]:focus:outline-none",
        className
      )}
      {...props}
    >
      <VelvetLayoutGuard locked={false}>
        <motion.div layoutRoot>
          <LayoutGroup id={`velvet-nav-content-group-${contentId}`} inherit={false}>
            <NavContentHoverContext.Provider value={contentHoverCtx}>
              {children}
            </NavContentHoverContext.Provider>
          </LayoutGroup>
        </motion.div>
      </VelvetLayoutGuard>
    </NavigationMenuPrimitive.Content>
  )
}

function NavigationMenuPositioner({
  className,
  side = "bottom",
  sideOffset = 10,
  align = "start",
  alignOffset = 0,
  ...props
}: NavigationMenuPrimitive.Positioner.Props) {
  return (
    <NavigationMenuPrimitive.Portal>
      <NavigationMenuPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        className={cn(
          "isolate z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-[top,left,right,bottom] duration-[var(--velvet-nav-duration,360ms)] ease-[cubic-bezier(0.22,1,0.36,1)] data-instant:transition-none data-[side=bottom]:before:top-[-10px] data-[side=bottom]:before:right-0 data-[side=bottom]:before:left-0",
          className
        )}
        {...props}
      >
        <NavigationMenuPrimitive.Popup className="xs:w-(--popup-width) relative h-(--popup-height) w-(--popup-width) origin-(--transform-origin) rounded-3xl border border-border/75 bg-popover/90 text-popover-foreground shadow-[0_18px_48px_-14px_rgba(0,0,0,0.2)] backdrop-blur-lg transition-[opacity,transform,width,height,scale,translate,border-radius] duration-[var(--velvet-nav-duration,360ms)] ease-[cubic-bezier(0.22,1,0.36,1)] outline-none data-ending-style:scale-92 data-ending-style:rounded-[34px] data-ending-style:opacity-0 data-starting-style:scale-92 data-starting-style:rounded-[34px] data-starting-style:opacity-0 dark:border-border/80 dark:bg-popover/85">
          <NavigationMenuPrimitive.Viewport className="relative size-full overflow-hidden rounded-[inherit]" />
        </NavigationMenuPrimitive.Popup>
      </NavigationMenuPrimitive.Positioner>
    </NavigationMenuPrimitive.Portal>
  )
}

function NavigationMenuLink({
  className,
  children,
  onPointerMove,
  onFocus,
  ...props
}: NavigationMenuPrimitive.Link.Props) {
  const topHoverCtx = React.useContext(NavHoverContext)
  const contentHoverCtx = React.useContext(NavContentHoverContext)
  const itemId = React.useId()
  const layoutEnabled = useVelvetLayoutEnabled()
  const gentle = useVelvetSpring("gentle")

  // Inside NavigationMenuContent: use contentHoverCtx (DocsSidebar / Select style gliding highlight)
  // At top level of NavigationMenuList: use topHoverCtx
  const isInContent = contentHoverCtx !== null
  const activeCtx = isInContent ? contentHoverCtx : topHoverCtx
  const isHighlighted = activeCtx?.hoveredId === itemId

  return (
    <NavigationMenuPrimitive.Link
      data-slot="navigation-menu-link"
      onPointerMove={(e) => {
        if (!isTouchPointer(e)) {
          activeCtx?.setHoveredId(itemId)
        }
        onPointerMove?.(e)
      }}
      onFocus={(e) => {
        if (isFocusVisible(e.currentTarget)) {
          activeCtx?.setHoveredId(itemId)
        }
        onFocus?.(e)
      }}
      className={cn(
        "relative flex items-center gap-1.5 rounded-full px-4 py-2 text-sm transition-[color] duration-200 outline-none focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-1 in-data-[slot=navigation-menu-content]:rounded-[11px] in-data-[slot=navigation-menu-content]:p-3 data-[active=true]:bg-muted/60 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {isHighlighted ? (
        <motion.span
          aria-hidden="true"
          layoutId={layoutEnabled ? activeCtx?.layoutId : undefined}
          transition={gentle}
          className={cn(
            "pointer-events-none absolute inset-0 bg-accent/90 ring-1 ring-border/70",
            isInContent ? "rounded-[11px]" : "rounded-full"
          )}
        />
      ) : null}
      <span className="relative z-10 flex w-full flex-col gap-0.5">
        {children}
      </span>
    </NavigationMenuPrimitive.Link>
  )
}

function NavigationMenuIndicator({
  className,
  ...props
}: React.ComponentPropsWithRef<typeof NavigationMenuPrimitive.Icon>) {
  return (
    <NavigationMenuPrimitive.Icon
      data-slot="navigation-menu-indicator"
      className={cn(
        "top-full z-1 flex h-1.5 items-end justify-center overflow-hidden",
        className
      )}
      {...props}
    >
      <div className="relative top-[60%] h-2 w-2 rotate-45 rounded-tl-sm bg-border shadow-md" />
    </NavigationMenuPrimitive.Icon>
  )
}

export {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
  NavigationMenuPositioner,
}
