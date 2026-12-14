"use client"

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { LayoutGroup, motion } from "motion/react"

import {
  isFocusVisible,
  isTouchPointer,
  useVelvetLayoutEnabled,
  useVelvetSpring,
} from "@/lib/motion"
import { cn } from "@/lib/utils"
import { ProgressiveBlur } from "@/components/ui/progressive-blur"

interface NavbarHoverContextValue {
  hoveredId: string | null
  setHoveredId: (id: string | null) => void
  layoutId: string
}

const NavbarHoverContext =
  React.createContext<NavbarHoverContextValue | null>(null)

export interface NavbarProps extends React.ComponentProps<"header"> {
  /** Keeps the navbar pinned to the top of its scroll container */
  sticky?: boolean
  /** Renders the seamless multi-layer ProgressiveBlur backdrop */
  showBlur?: boolean
  /** Peak backdrop blur radius passed to ProgressiveBlur */
  blur?: number
  /** Custom className for the underlying ProgressiveBlur layer (e.g. h-18) */
  blurClassName?: string
}

function Navbar({
  sticky = true,
  showBlur = true,
  blur = 20,
  blurClassName,
  className,
  children,
  ...props
}: NavbarProps) {
  return (
    <header
      data-slot="navbar"
      className={cn(
        "z-40 w-full",
        sticky ? "sticky top-0" : "relative",
        className
      )}
      {...props}
    >
      {showBlur ? (
        <ProgressiveBlur
          direction="top"
          blur={blur}
          className={cn("h-18", blurClassName)}
        />
      ) : null}
      {children}
    </header>
  )
}

function NavbarContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="navbar-content"
      className={cn(
        "relative z-10 flex h-14 w-full items-center justify-between gap-4 px-4 sm:px-8 lg:px-10",
        className
      )}
      {...props}
    />
  )
}

function NavbarBrand({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="navbar-brand"
      className={cn("flex shrink-0 items-center gap-2.5", className)}
      {...props}
    />
  )
}

function NavbarNav({
  className,
  children,
  onPointerLeave,
  ...props
}: React.ComponentProps<"nav">) {
  const id = React.useId()
  const [hoveredId, setHoveredId] = React.useState<string | null>(null)

  const ctx = React.useMemo<NavbarHoverContextValue>(
    () => ({
      hoveredId,
      setHoveredId,
      layoutId: `velvet-navbar-nav-${id}`,
    }),
    [hoveredId, id]
  )

  return (
    <LayoutGroup id={`velvet-navbar-group-${id}`} inherit={false}>
      <NavbarHoverContext.Provider value={ctx}>
        <motion.nav
          layoutRoot
          data-slot="navbar-nav"
          aria-label="Primary navigation"
          onPointerLeave={(e) => {
            setHoveredId(null)
            onPointerLeave?.(e)
          }}
          className={cn("flex items-center gap-0.5", className)}
          {...(props as React.ComponentProps<typeof motion.nav>)}
        >
          {children}
        </motion.nav>
      </NavbarHoverContext.Provider>
    </LayoutGroup>
  )
}

function NavbarLink({
  className,
  children,
  isActive = false,
  render,
  onPointerMove,
  onFocus,
  ...props
}: useRender.ComponentProps<"a"> & {
  isActive?: boolean
}) {
  const navCtx = React.useContext(NavbarHoverContext)
  const itemId = React.useId()
  const layoutEnabled = useVelvetLayoutEnabled()
  const gentle = useVelvetSpring("gentle")

  const isHighlighted = navCtx
    ? navCtx.hoveredId !== null
      ? navCtx.hoveredId === itemId
      : isActive
    : isActive

  const inner = (
    <>
      {isHighlighted && navCtx ? (
        <motion.span
          aria-hidden="true"
          layoutId={layoutEnabled ? navCtx.layoutId : undefined}
          style={{ borderRadius: 9999 }}
          transition={gentle}
          className="pointer-events-none absolute inset-0 bg-accent/90 ring-1 ring-border/70"
        />
      ) : null}
      <span className="relative z-10 inline-flex items-center gap-1.5">
        {children}
      </span>
    </>
  )

  return useRender({
    defaultTagName: "a",
    props: mergeProps<"a">(
      {
        className: cn(
          "relative inline-flex h-8 shrink-0 cursor-pointer items-center justify-center rounded-full px-3 text-xs font-medium whitespace-nowrap text-muted-foreground transition-[color] duration-200 outline-none select-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 data-active:text-foreground",
          className
        ),
        onPointerMove: (e) => {
          if (!isTouchPointer(e)) {
            navCtx?.setHoveredId(itemId)
          }
          onPointerMove?.(e)
        },
        onFocus: (e) => {
          if (isFocusVisible(e.currentTarget)) {
            navCtx?.setHoveredId(itemId)
          }
          onFocus?.(e)
        },
        children: inner,
      },
      props
    ),
    render,
    state: {
      slot: "navbar-link",
      active: isActive,
    },
  })
}

function NavbarActions({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="navbar-actions"
      className={cn("flex shrink-0 items-center gap-2", className)}
      {...props}
    />
  )
}

export {
  Navbar,
  NavbarContent,
  NavbarBrand,
  NavbarNav,
  NavbarLink,
  NavbarActions,
}
