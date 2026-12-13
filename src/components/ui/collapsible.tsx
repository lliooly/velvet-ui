"use client"

import * as React from "react"
import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible"
import { AnimatePresence, motion } from "motion/react"

import {
  useVelvetMotion,
  useVelvetSpring,
  useVelvetTransition,
  velvetDuration,
  velvetEase,
  VelvetLayoutGuard,
} from "@/lib/motion"
import { cn } from "@/lib/utils"

interface CollapsibleContextValue {
  open: boolean
  disableMotion: boolean
}

const CollapsibleContext = React.createContext<CollapsibleContextValue>({
  open: false,
  disableMotion: false,
})

function Collapsible({
  open,
  defaultOpen = false,
  onOpenChange,
  disableMotion = false,
  ...props
}: CollapsiblePrimitive.Root.Props & { disableMotion?: boolean }) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const isControlled = open !== undefined
  const resolvedOpen = isControlled ? open : uncontrolledOpen

  const handleOpenChange = React.useCallback<
    NonNullable<CollapsiblePrimitive.Root.Props["onOpenChange"]>
  >(
    (nextOpen, eventDetails) => {
      if (!isControlled) {
        setUncontrolledOpen(nextOpen)
      }
      onOpenChange?.(nextOpen, eventDetails)
    },
    [isControlled, onOpenChange]
  )

  const ctx = React.useMemo(
    () => ({ open: resolvedOpen, disableMotion }),
    [resolvedOpen, disableMotion]
  )

  return (
    <CollapsibleContext.Provider value={ctx}>
      <CollapsiblePrimitive.Root
        data-slot="collapsible"
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={handleOpenChange}
        {...props}
      />
    </CollapsibleContext.Provider>
  )
}

function CollapsibleTrigger({ ...props }: CollapsiblePrimitive.Trigger.Props) {
  return (
    <CollapsiblePrimitive.Trigger data-slot="collapsible-trigger" {...props} />
  )
}

function CollapsiblePanelBody({
  className,
  children,
}: {
  className?: CollapsiblePrimitive.Panel.Props["className"]
  children: React.ReactNode
}) {
  const { timeScale } = useVelvetMotion()
  const spring = useVelvetSpring("gentle")
  const opacityTransition = useVelvetTransition({
    duration: velvetDuration.fast,
    ease: velvetEase,
  })
  const [settled, setSettled] = React.useState(false)

  React.useEffect(() => {
    const timer = setTimeout(
      () => setSettled(true),
      Math.round(380 / Math.max(0.25, timeScale))
    )
    return () => clearTimeout(timer)
  }, [timeScale])

  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{
        height: spring,
        opacity: opacityTransition,
      }}
      onAnimationComplete={() => setSettled(true)}
      className={cn(
        "overflow-hidden will-change-[height,opacity]",
        typeof className === "string" ? className : undefined
      )}
    >
      <VelvetLayoutGuard locked={!settled}>{children}</VelvetLayoutGuard>
    </motion.div>
  )
}

function CollapsibleContent({
  className,
  children,
  disableMotion: localDisableMotion = false,
  ...props
}: CollapsiblePrimitive.Panel.Props & { disableMotion?: boolean }) {
  const { open, disableMotion: rootDisableMotion } =
    React.useContext(CollapsibleContext)
  const { disabled: globalDisabled } = useVelvetMotion()
  const isStatic = localDisableMotion || rootDisableMotion || globalDisabled

  if (isStatic) {
    return (
      <CollapsiblePrimitive.Panel
        data-slot="collapsible-content"
        className={cn("overflow-hidden", className)}
        {...props}
      >
        {children}
      </CollapsiblePrimitive.Panel>
    )
  }

  return (
    <CollapsiblePrimitive.Panel
      data-slot="collapsible-content"
      keepMounted
      hidden={false}
      className="overflow-hidden"
      {...props}
    >
      <AnimatePresence initial={false}>
        {open ? (
          <CollapsiblePanelBody key="collapsible-body" className={className}>
            {children}
          </CollapsiblePanelBody>
        ) : null}
      </AnimatePresence>
    </CollapsiblePrimitive.Panel>
  )
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent }
