"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { AnimatePresence, motion } from "motion/react"

import {
  VelvetLayoutGuard,
  getDropletMotion,
  useVelvetMotion,
  useVelvetSpring,
  useVelvetTransition,
  velvetEase,
  type VelvetSide,
} from "@/lib/motion"
import { cn } from "@/lib/utils"

interface PopoverContextValue {
  open: boolean
}

const PopoverContext = React.createContext<PopoverContextValue>({ open: false })

function normalizeSide(
  side?: PopoverPrimitive.Positioner.Props["side"]
): VelvetSide {
  if (side === "top" || side === "bottom" || side === "left" || side === "right") {
    return side
  }
  if (side === "inline-start") return "left"
  if (side === "inline-end") return "right"
  return "bottom"
}

function Popover({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  ...props
}: PopoverPrimitive.Root.Props) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : uncontrolledOpen

  return (
    <PopoverContext.Provider value={{ open }}>
      <PopoverPrimitive.Root
        data-slot="popover"
        open={open}
        onOpenChange={(nextOpen, details) => {
          if (!isControlled) setUncontrolledOpen(nextOpen)
          onOpenChange?.(nextOpen, details)
        }}
        {...props}
      />
    </PopoverContext.Provider>
  )
}

function PopoverTrigger({ ...props }: PopoverPrimitive.Trigger.Props) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />
}

function PopoverPresenceBody({
  className,
  align,
  alignOffset,
  side,
  sideOffset,
  isStatic,
  children,
  ...props
}: PopoverPrimitive.Popup.Props &
  Pick<
    PopoverPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset"
  > & {
    isStatic: boolean
  }) {
  const { timeScale } = useVelvetMotion()
  const gentle = useVelvetSpring("gentle")
  const exitTransition = useVelvetTransition({
    duration: 0.18,
    ease: velvetEase,
  })
  const [settled, setSettled] = React.useState(false)
  const droplet = getDropletMotion(normalizeSide(side))

  React.useEffect(() => {
    if (isStatic) return
    const timer = setTimeout(
      () => setSettled(true),
      Math.round(320 / Math.max(0.25, timeScale))
    )
    return () => clearTimeout(timer)
  }, [isStatic, timeScale])

  return (
    <PopoverPrimitive.Positioner
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
      collisionPadding={12}
      className="isolate z-50"
    >
      <PopoverPrimitive.Popup
        data-slot="popover-content"
        render={
          <motion.div
            layoutRoot
            style={{ transformOrigin: droplet.origin }}
            initial={isStatic ? false : droplet.initial}
            animate={droplet.animate}
            onAnimationComplete={() => setSettled(true)}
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
          "z-50 flex w-72 max-w-[calc(100vw-1.5rem)] origin-(--transform-origin) flex-col gap-4 rounded-3xl bg-popover/82 p-4 text-sm text-popover-foreground shadow-[0_18px_44px_-10px_rgba(0,0,0,0.2)] ring-1 ring-foreground/8 backdrop-blur-2xl outline-hidden dark:bg-popover/78 dark:ring-white/12",
          className
        )}
        {...props}
      >
        <VelvetLayoutGuard locked={!isStatic && !settled}>
          {children}
        </VelvetLayoutGuard>
      </PopoverPrimitive.Popup>
    </PopoverPrimitive.Positioner>
  )
}

function PopoverContent({
  className,
  align = "center",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 6,
  disableMotion = false,
  children,
  ...props
}: PopoverPrimitive.Popup.Props &
  Pick<
    PopoverPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset"
  > & {
    disableMotion?: boolean
  }) {
  const { open } = React.useContext(PopoverContext)
  const { disabled: globalDisabled } = useVelvetMotion()
  const isStatic = disableMotion || globalDisabled

  return (
    <PopoverPrimitive.Portal keepMounted>
      <AnimatePresence>
        {open ? (
          <PopoverPresenceBody
            key="popover-positioner"
            className={className}
            align={align}
            alignOffset={alignOffset}
            side={side}
            sideOffset={sideOffset}
            isStatic={isStatic}
            {...props}
          >
            {children}
          </PopoverPresenceBody>
        ) : null}
      </AnimatePresence>
    </PopoverPrimitive.Portal>
  )
}

function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-header"
      className={cn("flex flex-col gap-1 text-sm", className)}
      {...props}
    />
  )
}

function PopoverTitle({ className, ...props }: PopoverPrimitive.Title.Props) {
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      className={cn("text-base font-medium", className)}
      {...props}
    />
  )
}

function PopoverDescription({
  className,
  ...props
}: PopoverPrimitive.Description.Props) {
  return (
    <PopoverPrimitive.Description
      data-slot="popover-description"
      className={cn("text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
}
