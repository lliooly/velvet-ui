"use client"

import * as React from "react"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"
import { AnimatePresence, motion } from "motion/react"

import {
  getSideOffset,
  useVelvetMotion,
  useVelvetSpring,
  useVelvetTransition,
  velvetEase,
  type VelvetSide,
} from "@/lib/motion"
import { cn } from "@/lib/utils"

interface TooltipContextValue {
  open: boolean
}

const TooltipContext = React.createContext<TooltipContextValue>({ open: false })

function normalizeSide(
  side?: TooltipPrimitive.Positioner.Props["side"]
): VelvetSide {
  if (side === "top" || side === "bottom" || side === "left" || side === "right") {
    return side
  }
  if (side === "inline-start") return "left"
  if (side === "inline-end") return "right"
  return "top"
}

function TooltipProvider({
  delay = 120,
  ...props
}: TooltipPrimitive.Provider.Props) {
  return (
    <TooltipPrimitive.Provider
      data-slot="tooltip-provider"
      delay={delay}
      {...props}
    />
  )
}

function Tooltip({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  ...props
}: TooltipPrimitive.Root.Props) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : uncontrolledOpen

  return (
    <TooltipContext.Provider value={{ open }}>
      <TooltipPrimitive.Root
        data-slot="tooltip"
        open={open}
        onOpenChange={(nextOpen, details) => {
          if (!isControlled) setUncontrolledOpen(nextOpen)
          onOpenChange?.(nextOpen, details)
        }}
        {...props}
      />
    </TooltipContext.Provider>
  )
}

function TooltipTrigger({ ...props }: TooltipPrimitive.Trigger.Props) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

function TooltipContent({
  className,
  side = "top",
  sideOffset = 6,
  align = "center",
  alignOffset = 0,
  disableMotion = false,
  children,
  ...props
}: TooltipPrimitive.Popup.Props &
  Pick<
    TooltipPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset"
  > & {
    disableMotion?: boolean
  }) {
  const { open } = React.useContext(TooltipContext)
  const { disabled: globalDisabled } = useVelvetMotion()
  const gentle = useVelvetSpring("gentle")
  const exitTransition = useVelvetTransition({
    duration: 0.15,
    ease: velvetEase,
  })

  const isStatic = disableMotion || globalDisabled
  const offset = getSideOffset(normalizeSide(side), 5)

  return (
    <TooltipPrimitive.Portal keepMounted>
      <AnimatePresence>
        {open ? (
          <TooltipPrimitive.Positioner
            key="tooltip-positioner"
            align={align}
            alignOffset={alignOffset}
            side={side}
            sideOffset={sideOffset}
            collisionPadding={12}
            className="isolate z-50"
          >
            <TooltipPrimitive.Popup
              data-slot="tooltip-content"
              render={
                <motion.div
                  initial={
                    isStatic
                      ? false
                      : {
                          opacity: 0,
                          scale: 0.9,
                          x: offset.x,
                          y: offset.y,
                          filter: "blur(3px)",
                        }
                  }
                  animate={{
                    opacity: 1,
                    scale: 1,
                    x: 0,
                    y: 0,
                    filter: "blur(0px)",
                  }}
                  exit={
                    isStatic
                      ? undefined
                      : {
                          opacity: 0,
                          scale: 0.92,
                          x: offset.x * 0.5,
                          y: offset.y * 0.5,
                          filter: "blur(2px)",
                          transition: exitTransition,
                        }
                  }
                  transition={isStatic ? { duration: 0 } : gentle}
                />
              }
              className={cn(
                "z-50 inline-flex w-max max-w-[min(20rem,calc(100vw-1.5rem))] origin-(--transform-origin) items-center gap-1.5 rounded-full border border-foreground/10 bg-foreground/88 px-3 py-1.5 text-xs leading-snug text-balance text-background shadow-[0_10px_28px_-6px_rgba(0,0,0,0.24)] backdrop-blur-xl has-data-[slot=kbd]:pr-1.5 **:data-[slot=kbd]:relative **:data-[slot=kbd]:isolate **:data-[slot=kbd]:z-50 **:data-[slot=kbd]:rounded-lg",
                className
              )}
              {...props}
            >
              {children}
              <TooltipPrimitive.Arrow className="z-50 size-2 translate-y-[calc(-50%-2px)] rotate-45 rounded-[2px] bg-foreground/88 fill-foreground/88 data-[side=bottom]:top-1 data-[side=inline-end]:top-1/2! data-[side=inline-end]:-left-1 data-[side=inline-end]:translate-x-[1.5px] data-[side=inline-end]:-translate-y-1/2 data-[side=inline-start]:top-1/2! data-[side=inline-start]:-right-1 data-[side=inline-start]:translate-x-[-1.5px] data-[side=inline-start]:-translate-y-1/2 data-[side=left]:top-1/2! data-[side=left]:-right-1 data-[side=left]:translate-x-[-1.5px] data-[side=left]:-translate-y-1/2 data-[side=right]:top-1/2! data-[side=right]:-left-1 data-[side=right]:translate-x-[1.5px] data-[side=right]:-translate-y-1/2 data-[side=top]:-bottom-2" />
            </TooltipPrimitive.Popup>
          </TooltipPrimitive.Positioner>
        ) : null}
      </AnimatePresence>
    </TooltipPrimitive.Portal>
  )
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }
