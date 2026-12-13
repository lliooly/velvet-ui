"use client"

import * as React from "react"
import { PreviewCard as PreviewCardPrimitive } from "@base-ui/react/preview-card"
import { AnimatePresence, motion } from "motion/react"

import {
  VelvetLayoutGuard,
  getSideOffset,
  useLiquidInteraction,
  useVelvetMotion,
  useVelvetSpring,
  useVelvetTransition,
  velvetEase,
  type VelvetSide,
} from "@/lib/motion"
import { cn } from "@/lib/utils"

interface HoverCardContextValue {
  open: boolean
}

const HoverCardContext = React.createContext<HoverCardContextValue>({
  open: false,
})

function normalizeSide(
  side?: PreviewCardPrimitive.Positioner.Props["side"]
): VelvetSide {
  if (side === "top" || side === "bottom" || side === "left" || side === "right") {
    return side
  }
  if (side === "inline-start") return "left"
  if (side === "inline-end") return "right"
  return "bottom"
}

function HoverCard({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  ...props
}: PreviewCardPrimitive.Root.Props) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : uncontrolledOpen

  return (
    <HoverCardContext.Provider value={{ open }}>
      <PreviewCardPrimitive.Root
        data-slot="hover-card"
        open={open}
        onOpenChange={(nextOpen, details) => {
          if (!isControlled) setUncontrolledOpen(nextOpen)
          onOpenChange?.(nextOpen, details)
        }}
        {...props}
      />
    </HoverCardContext.Provider>
  )
}

function HoverCardTrigger({
  delay = 90,
  closeDelay = 120,
  ...props
}: PreviewCardPrimitive.Trigger.Props) {
  return (
    <PreviewCardPrimitive.Trigger
      data-slot="hover-card-trigger"
      delay={delay}
      closeDelay={closeDelay}
      {...props}
    />
  )
}

function HoverCardPresenceBody({
  className,
  side,
  sideOffset,
  align,
  alignOffset,
  isStatic,
  children,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  ...props
}: PreviewCardPrimitive.Popup.Props &
  Pick<
    PreviewCardPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset"
  > & {
    isStatic: boolean
  }) {
  const { timeScale } = useVelvetMotion()
  const velvet = useVelvetSpring("velvet")
  const exitTransition = useVelvetTransition({
    duration: 0.16,
    ease: velvetEase,
  })
  const [settled, setSettled] = React.useState(false)
  const offset = getSideOffset(normalizeSide(side), 8)

  React.useEffect(() => {
    if (isStatic) return
    const timer = setTimeout(
      () => setSettled(true),
      Math.round(300 / Math.max(0.25, timeScale))
    )
    return () => clearTimeout(timer)
  }, [isStatic, timeScale])

  const liquid = useLiquidInteraction({
    disabled: isStatic,
    pressScale: 1.02,
    maxDrag: 8,
    dragFactor: 0.16,
    sheenSize: 160,
    sheenOpacity: 0.22,
  })

  return (
    <PreviewCardPrimitive.Positioner
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
      className="isolate z-50"
    >
      <PreviewCardPrimitive.Popup
        data-slot="hover-card-content"
        onPointerEnter={(e) => {
          liquid.handlers.onPointerEnter(e)
          onPointerEnter?.(e)
        }}
        onPointerMove={(e) => {
          liquid.handlers.onPointerMove(e)
          onPointerMove?.(e)
        }}
        onPointerLeave={(e) => {
          liquid.handlers.onPointerLeave()
          onPointerLeave?.(e)
        }}
        onPointerDown={(e) => {
          liquid.handlers.onPointerDown(e)
          onPointerDown?.(e)
        }}
        render={
          <motion.div
            style={liquid.motionStyle}
            initial={
              isStatic
                ? false
                : {
                    opacity: 0,
                    scale: 0.94,
                    x: offset.x,
                    y: offset.y,
                    filter: "blur(5px)",
                  }
            }
            animate={{
              opacity: 1,
              scale: 1,
              x: 0,
              y: 0,
              filter: "blur(0px)",
            }}
            onAnimationComplete={() => setSettled(true)}
            exit={
              isStatic
                ? undefined
                : {
                    opacity: 0,
                    scale: 0.95,
                    x: offset.x * 0.6,
                    y: offset.y * 0.6,
                    filter: "blur(4px)",
                    transition: exitTransition,
                  }
            }
            transition={isStatic ? { duration: 0 } : velvet}
          />
        }
        className={cn(
          "relative z-50 w-72 origin-(--transform-origin) overflow-hidden rounded-3xl bg-popover/84 p-4 text-sm text-popover-foreground shadow-[0_18px_44px_-10px_rgba(0,0,0,0.2)] ring-1 ring-foreground/8 backdrop-blur-2xl outline-hidden dark:bg-popover/78 dark:ring-white/12",
          className
        )}
        {...props}
      >
        {!isStatic ? (
          <motion.span
            aria-hidden="true"
            style={liquid.sheenStyle}
            className="pointer-events-none absolute inset-0 rounded-[inherit]"
          />
        ) : null}
        <VelvetLayoutGuard locked={!isStatic && !settled}>
          <motion.div layoutRoot className="relative z-10">
            {children}
          </motion.div>
        </VelvetLayoutGuard>
      </PreviewCardPrimitive.Popup>
    </PreviewCardPrimitive.Positioner>
  )
}

function HoverCardContent({
  className,
  side = "bottom",
  sideOffset = 6,
  align = "center",
  alignOffset = 4,
  disableMotion = false,
  children,
  ...props
}: PreviewCardPrimitive.Popup.Props &
  Pick<
    PreviewCardPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset"
  > & {
    disableMotion?: boolean
  }) {
  const { open } = React.useContext(HoverCardContext)
  const { disabled: globalDisabled } = useVelvetMotion()
  const isStatic = disableMotion || globalDisabled

  return (
    <PreviewCardPrimitive.Portal data-slot="hover-card-portal" keepMounted>
      <AnimatePresence>
        {open ? (
          <HoverCardPresenceBody
            key="hover-card-positioner"
            className={className}
            side={side}
            sideOffset={sideOffset}
            align={align}
            alignOffset={alignOffset}
            isStatic={isStatic}
            {...props}
          >
            {children}
          </HoverCardPresenceBody>
        ) : null}
      </AnimatePresence>
    </PreviewCardPrimitive.Portal>
  )
}

export { HoverCard, HoverCardTrigger, HoverCardContent }
