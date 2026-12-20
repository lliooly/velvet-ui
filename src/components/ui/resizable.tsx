"use client"

import * as React from "react"
import { motion } from "motion/react"
import * as ResizablePrimitive from "react-resizable-panels"

import {
  isTouchPointer,
  useVelvetMotion,
  useVelvetSpring,
} from "@/lib/motion"
import { cn } from "@/lib/utils"

function ResizablePanelGroup({
  className,
  ...props
}: ResizablePrimitive.GroupProps) {
  return (
    <ResizablePrimitive.Group
      data-slot="resizable-panel-group"
      className={cn(
        "flex h-full w-full aria-[orientation=vertical]:flex-col",
        className
      )}
      {...props}
    />
  )
}

function ResizablePanel({ ...props }: ResizablePrimitive.PanelProps) {
  return <ResizablePrimitive.Panel data-slot="resizable-panel" {...props} />
}

function ResizableHandle({
  withHandle,
  className,
  disableMotion = false,
  ...props
}: ResizablePrimitive.SeparatorProps & {
  withHandle?: boolean
  disableMotion?: boolean
}) {
  const { disabled: globalDisabled } = useVelvetMotion()
  const isStatic = disableMotion || globalDisabled
  const spring = useVelvetSpring("gentle")
  const [dragging, setDragging] = React.useState(false)
  const [hovered, setHovered] = React.useState(false)

  React.useEffect(() => {
    if (!dragging) return
    const stop = () => setDragging(false)
    window.addEventListener("pointerup", stop)
    window.addEventListener("pointercancel", stop)
    return () => {
      window.removeEventListener("pointerup", stop)
      window.removeEventListener("pointercancel", stop)
    }
  }, [dragging])

  return (
    <ResizablePrimitive.Separator
      data-slot="resizable-handle"
      onPointerEnter={(e) => {
        if (!isTouchPointer(e)) setHovered(true)
      }}
      onPointerLeave={(e) => {
        if (!isTouchPointer(e)) setHovered(false)
      }}
      onPointerDown={() => setDragging(true)}
      className={cn(
        "group/resizable-handle relative flex w-px items-center justify-center bg-border/80 ring-offset-background transition-[background-color] duration-200 after:absolute after:inset-y-0 after:left-1/2 after:w-2.5 after:-translate-x-1/2 hover:bg-foreground/30 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-hidden aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-full aria-[orientation=horizontal]:after:left-0 aria-[orientation=horizontal]:after:h-2.5 aria-[orientation=horizontal]:after:w-full aria-[orientation=horizontal]:after:translate-x-0 aria-[orientation=horizontal]:after:-translate-y-1/2 [&[aria-orientation=horizontal]>div]:rotate-90",
        dragging && "bg-foreground/45",
        className
      )}
      {...props}
    >
      {withHandle ? (
        <motion.div
          animate={
            isStatic
              ? undefined
              : {
                  scaleY: dragging ? 1.28 : hovered ? 1.12 : 1,
                  scaleX: dragging ? 1.35 : hovered ? 1.12 : 1,
                }
          }
          transition={spring}
          className={cn(
            "z-10 flex h-7 w-1.5 shrink-0 items-center justify-center rounded-full border border-border/80 bg-background/95 shadow-xs backdrop-blur-sm transition-[background-color,border-color] duration-150",
            (hovered || dragging) && "border-foreground/30 bg-foreground/85"
          )}
        />
      ) : null}
    </ResizablePrimitive.Separator>
  )
}

export { ResizableHandle, ResizablePanel, ResizablePanelGroup }
