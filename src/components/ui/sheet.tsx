"use client"

import * as React from "react"
import { Dialog as SheetPrimitive } from "@base-ui/react/dialog"
import { XIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import {
  VelvetLayoutGuard,
  useVelvetMotion,
  useVelvetSpring,
  useVelvetTransition,
  velvetEase,
} from "@/lib/motion"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

interface SheetContextValue {
  open: boolean
}

const SheetContext = React.createContext<SheetContextValue>({ open: false })

function Sheet({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  ...props
}: SheetPrimitive.Root.Props) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : uncontrolledOpen

  return (
    <SheetContext.Provider value={{ open }}>
      <SheetPrimitive.Root
        data-slot="sheet"
        open={open}
        onOpenChange={(nextOpen, details) => {
          if (!isControlled) setUncontrolledOpen(nextOpen)
          onOpenChange?.(nextOpen, details)
        }}
        {...props}
      />
    </SheetContext.Provider>
  )
}

function SheetTrigger({ ...props }: SheetPrimitive.Trigger.Props) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetClose({ ...props }: SheetPrimitive.Close.Props) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetPortal({ ...props }: SheetPrimitive.Portal.Props) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />
}

function SheetOverlay({ className, ...props }: SheetPrimitive.Backdrop.Props) {
  const { disabled: globalDisabled } = useVelvetMotion()
  const fadeTransition = useVelvetTransition({
    duration: 0.28,
    ease: velvetEase,
  })

  return (
    <SheetPrimitive.Backdrop
      data-slot="sheet-overlay"
      render={
        <motion.div
          initial={globalDisabled ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={globalDisabled ? undefined : { opacity: 0 }}
          transition={globalDisabled ? { duration: 0 } : fadeTransition}
        />
      }
      className={cn(
        "fixed inset-0 z-50 bg-black/28 supports-backdrop-filter:backdrop-blur-md",
        className
      )}
      {...props}
    />
  )
}

function getSheetSlide(side: "top" | "right" | "bottom" | "left") {
  switch (side) {
    case "right":
      return { x: "calc(100% + 24px)", y: 0 }
    case "left":
      return { x: "calc(-100% - 24px)", y: 0 }
    case "top":
      return { x: 0, y: "calc(-100% - 24px)" }
    case "bottom":
      return { x: 0, y: "calc(100% + 24px)" }
  }
}

function SheetPresenceBody({
  className,
  children,
  side,
  showCloseButton,
  isStatic,
  ...props
}: SheetPrimitive.Popup.Props & {
  side: "top" | "right" | "bottom" | "left"
  showCloseButton: boolean
  isStatic: boolean
}) {
  const { timeScale } = useVelvetMotion()
  const gentle = useVelvetSpring("gentle")
  const exitTransition = useVelvetTransition({
    duration: 0.24,
    ease: velvetEase,
  })
  const [settled, setSettled] = React.useState(false)
  const offscreen = getSheetSlide(side)

  React.useEffect(() => {
    if (isStatic) return
    const timer = setTimeout(
      () => setSettled(true),
      Math.round(380 / Math.max(0.25, timeScale))
    )
    return () => clearTimeout(timer)
  }, [isStatic, timeScale])

  return (
    <>
      <SheetOverlay />
      <SheetPrimitive.Popup
        data-slot="sheet-content"
        data-side={side}
        render={
          <motion.div
            layoutRoot
            initial={
              isStatic
                ? false
                : { ...offscreen, opacity: 0.65, scale: 0.97 }
            }
            animate={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            onAnimationComplete={() => setSettled(true)}
            exit={
              isStatic
                ? undefined
                : {
                    ...offscreen,
                    opacity: 0.65,
                    scale: 0.97,
                    transition: exitTransition,
                  }
            }
            transition={isStatic ? { duration: 0 } : gentle}
          />
        }
        className={cn(
          "fixed z-50 flex flex-col overflow-hidden rounded-4xl border border-foreground/8 bg-popover/84 bg-clip-padding text-sm text-popover-foreground shadow-[0_24px_60px_-12px_rgba(0,0,0,0.26)] backdrop-blur-2xl outline-none data-[side=bottom]:inset-x-3 data-[side=bottom]:bottom-3 data-[side=bottom]:h-auto data-[side=bottom]:max-h-[calc(100dvh-1.5rem)] data-[side=left]:inset-y-3 data-[side=left]:left-3 data-[side=left]:h-[calc(100dvh-1.5rem)] data-[side=left]:w-[calc(100%-1.5rem)] data-[side=right]:inset-y-3 data-[side=right]:right-3 data-[side=right]:h-[calc(100dvh-1.5rem)] data-[side=right]:w-[calc(100%-1.5rem)] data-[side=top]:inset-x-3 data-[side=top]:top-3 data-[side=top]:h-auto data-[side=top]:max-h-[calc(100dvh-1.5rem)] data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm dark:border-white/12 dark:bg-popover/78",
          className
        )}
        {...props}
      >
        <VelvetLayoutGuard locked={!isStatic && !settled}>
          {children}
        </VelvetLayoutGuard>
        {showCloseButton && (
          <SheetPrimitive.Close
            data-slot="sheet-close"
            render={
              <Button
                variant="ghost"
                className="absolute top-4 right-4 bg-secondary/80"
                size="icon-sm"
              />
            }
          >
            <XIcon />
            <span className="sr-only">Close</span>
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Popup>
    </>
  )
}

function SheetContent({
  className,
  children,
  side = "right",
  showCloseButton = true,
  disableMotion = false,
  ...props
}: SheetPrimitive.Popup.Props & {
  side?: "top" | "right" | "bottom" | "left"
  showCloseButton?: boolean
  disableMotion?: boolean
}) {
  const { open } = React.useContext(SheetContext)
  const { disabled: globalDisabled } = useVelvetMotion()
  const isStatic = disableMotion || globalDisabled

  return (
    <SheetPortal keepMounted>
      <AnimatePresence>
        {open ? (
          <SheetPresenceBody
            key="sheet-presence"
            className={className}
            side={side}
            showCloseButton={showCloseButton}
            isStatic={isStatic}
            {...props}
          >
            {children}
          </SheetPresenceBody>
        ) : null}
      </AnimatePresence>
    </SheetPortal>
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("flex flex-col gap-1.5 p-6", className)}
      {...props}
    />
  )
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn("mt-auto flex flex-col gap-2 p-6", className)}
      {...props}
    />
  )
}

function SheetTitle({ className, ...props }: SheetPrimitive.Title.Props) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn(
        "font-heading text-base font-medium text-foreground",
        className
      )}
      {...props}
    />
  )
}

function SheetDescription({
  className,
  ...props
}: SheetPrimitive.Description.Props) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}
