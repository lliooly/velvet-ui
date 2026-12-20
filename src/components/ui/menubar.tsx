"use client"

import * as React from "react"
import { Menubar as MenubarPrimitive } from "@base-ui/react/menubar"
import { LayoutGroup, motion } from "motion/react"

import {
  isFocusVisible,
  isTouchPointer,
  useVelvetLayoutEnabled,
  useVelvetSpring,
} from "@/lib/motion"
import { cn } from "@/lib/utils"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface MenubarHoverContextValue {
  hoveredId: string | null
  setHoveredId: (id: string | null) => void
  layoutId: string
}

const MenubarHoverContext =
  React.createContext<MenubarHoverContextValue | null>(null)

function Menubar({
  className,
  onPointerLeave,
  ...props
}: MenubarPrimitive.Props) {
  const [hoveredId, setHoveredId] = React.useState<string | null>(null)
  const id = React.useId()

  const ctx = React.useMemo(
    () => ({
      hoveredId,
      setHoveredId,
      layoutId: `velvet-menubar-${id}`,
    }),
    [hoveredId, id]
  )

  return (
    <LayoutGroup id={`velvet-menubar-group-${id}`} inherit={false}>
      <MenubarHoverContext.Provider value={ctx}>
        <MenubarPrimitive
          data-slot="menubar"
          onPointerLeave={(e) => {
            setHoveredId(null)
            onPointerLeave?.(e)
          }}
          className={cn(
            "flex h-10 items-center gap-0.5 rounded-full border border-border/80 bg-background/85 p-1 backdrop-blur-md dark:bg-card/75",
            className
          )}
          {...props}
        />
      </MenubarHoverContext.Provider>
    </LayoutGroup>
  )
}

function MenubarMenu({ ...props }: React.ComponentProps<typeof DropdownMenu>) {
  return <DropdownMenu data-slot="menubar-menu" {...props} />
}

function MenubarGroup({
  ...props
}: React.ComponentProps<typeof DropdownMenuGroup>) {
  return <DropdownMenuGroup data-slot="menubar-group" {...props} />
}

function MenubarPortal({
  ...props
}: React.ComponentProps<typeof DropdownMenuPortal>) {
  return <DropdownMenuPortal data-slot="menubar-portal" {...props} />
}

function MenubarTrigger({
  className,
  children,
  onPointerEnter,
  onFocus,
  ...props
}: React.ComponentProps<typeof DropdownMenuTrigger>) {
  const hoverCtx = React.useContext(MenubarHoverContext)
  const itemId = React.useId()
  const layoutEnabled = useVelvetLayoutEnabled()
  const spring = useVelvetSpring("velvet")

  const isHovered = hoverCtx?.hoveredId === itemId

  return (
    <DropdownMenuTrigger
      data-slot="menubar-trigger"
      onPointerEnter={(e) => {
        if (!isTouchPointer(e)) {
          hoverCtx?.setHoveredId(itemId)
        }
        onPointerEnter?.(e)
      }}
      onFocus={(e) => {
        if (isFocusVisible(e.currentTarget)) {
          hoverCtx?.setHoveredId(itemId)
        }
        onFocus?.(e)
      }}
      className={cn(
        "relative flex h-8 shrink-0 cursor-pointer items-center rounded-full px-3 text-sm font-medium whitespace-nowrap outline-hidden select-none transition-[color] duration-150 aria-expanded:bg-muted/85 aria-expanded:text-foreground",
        className
      )}
      {...props}
    >
      {isHovered ? (
        <motion.span
          aria-hidden="true"
          layoutId={layoutEnabled ? hoverCtx?.layoutId : undefined}
          transition={spring}
          className="pointer-events-none absolute inset-0 rounded-full bg-muted/80"
        />
      ) : null}
      <span className="relative z-10 inline-flex items-center">{children}</span>
    </DropdownMenuTrigger>
  )
}

function MenubarContent({
  className,
  align = "start",
  alignOffset = -4,
  sideOffset = 8,
  ...props
}: React.ComponentProps<typeof DropdownMenuContent>) {
  return (
    <DropdownMenuContent
      data-slot="menubar-content"
      align={align}
      alignOffset={alignOffset}
      sideOffset={sideOffset}
      className={cn("min-w-48", className)}
      {...props}
    />
  )
}

function MenubarItem({
  className,
  inset,
  variant = "default",
  ...props
}: React.ComponentProps<typeof DropdownMenuItem>) {
  return (
    <DropdownMenuItem
      data-slot="menubar-item"
      inset={inset}
      variant={variant}
      className={className}
      {...props}
    />
  )
}

function MenubarCheckboxItem({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuCheckboxItem>) {
  return (
    <DropdownMenuCheckboxItem
      data-slot="menubar-checkbox-item"
      className={className}
      {...props}
    />
  )
}

function MenubarRadioGroup({
  ...props
}: React.ComponentProps<typeof DropdownMenuRadioGroup>) {
  return <DropdownMenuRadioGroup data-slot="menubar-radio-group" {...props} />
}

function MenubarRadioItem({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuRadioItem>) {
  return (
    <DropdownMenuRadioItem
      data-slot="menubar-radio-item"
      className={className}
      {...props}
    />
  )
}

function MenubarLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuLabel> & {
  inset?: boolean
}) {
  return (
    <DropdownMenuLabel
      data-slot="menubar-label"
      inset={inset}
      className={className}
      {...props}
    />
  )
}

function MenubarSeparator({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuSeparator>) {
  return (
    <DropdownMenuSeparator
      data-slot="menubar-separator"
      className={className}
      {...props}
    />
  )
}

function MenubarShortcut({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuShortcut>) {
  return (
    <DropdownMenuShortcut
      data-slot="menubar-shortcut"
      className={className}
      {...props}
    />
  )
}

function MenubarSub({
  ...props
}: React.ComponentProps<typeof DropdownMenuSub>) {
  return <DropdownMenuSub data-slot="menubar-sub" {...props} />
}

function MenubarSubTrigger({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuSubTrigger> & {
  inset?: boolean
}) {
  return (
    <DropdownMenuSubTrigger
      data-slot="menubar-sub-trigger"
      inset={inset}
      className={className}
      {...props}
    />
  )
}

function MenubarSubContent({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuSubContent>) {
  return (
    <DropdownMenuSubContent
      data-slot="menubar-sub-content"
      className={cn("min-w-36", className)}
      {...props}
    />
  )
}

export {
  Menubar,
  MenubarPortal,
  MenubarMenu,
  MenubarTrigger,
  MenubarContent,
  MenubarGroup,
  MenubarSeparator,
  MenubarLabel,
  MenubarItem,
  MenubarShortcut,
  MenubarCheckboxItem,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSub,
  MenubarSubTrigger,
  MenubarSubContent,
}
