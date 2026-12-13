"use client"

import * as React from "react"
import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion"
import { ChevronDownIcon } from "lucide-react"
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

interface AccordionRootContextValue {
  openValues: unknown[]
  disableMotion: boolean
}

const AccordionRootContext = React.createContext<AccordionRootContextValue>({
  openValues: [],
  disableMotion: false,
})

interface AccordionItemContextValue {
  isOpen: boolean
  disableMotion: boolean
}

const AccordionItemContext = React.createContext<AccordionItemContextValue>({
  isOpen: false,
  disableMotion: false,
})

function Accordion({
  className,
  value,
  defaultValue,
  onValueChange,
  disableMotion = false,
  ...props
}: AccordionPrimitive.Root.Props & { disableMotion?: boolean }) {
  const [uncontrolledValue, setUncontrolledValue] = React.useState<unknown[]>(
    () => (Array.isArray(defaultValue) ? defaultValue : [])
  )
  const isControlled = value !== undefined
  const openValues = isControlled ? value : uncontrolledValue

  const handleValueChange = React.useCallback<
    NonNullable<AccordionPrimitive.Root.Props["onValueChange"]>
  >(
    (nextValue, eventDetails) => {
      if (!isControlled) {
        setUncontrolledValue(nextValue)
      }
      onValueChange?.(nextValue, eventDetails)
    },
    [isControlled, onValueChange]
  )

  const ctx = React.useMemo(
    () => ({ openValues, disableMotion }),
    [openValues, disableMotion]
  )

  return (
    <AccordionRootContext.Provider value={ctx}>
      <AccordionPrimitive.Root
        data-slot="accordion"
        value={value}
        defaultValue={defaultValue}
        onValueChange={handleValueChange}
        className={cn(
          "flex w-full flex-col overflow-hidden rounded-3xl border border-border/80 bg-card/80 backdrop-blur-md",
          className
        )}
        {...props}
      />
    </AccordionRootContext.Provider>
  )
}

function AccordionItem({
  className,
  value,
  ...props
}: AccordionPrimitive.Item.Props) {
  const { openValues, disableMotion } = React.useContext(AccordionRootContext)
  const itemRef = React.useRef<HTMLDivElement>(null)
  const [domOpen, setDomOpen] = React.useState(false)

  const hasExplicitValue = value !== undefined
  const isOpen = hasExplicitValue ? openValues.includes(value) : domOpen

  // Fallback observer when consumers omit `value` on AccordionItem
  React.useEffect(() => {
    if (hasExplicitValue) return
    const el = itemRef.current
    if (!el) return
    const sync = () => setDomOpen(el.hasAttribute("data-open"))
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(el, {
      attributes: true,
      attributeFilter: ["data-open"],
    })
    return () => observer.disconnect()
  }, [hasExplicitValue])

  const itemCtx = React.useMemo(
    () => ({ isOpen, disableMotion }),
    [isOpen, disableMotion]
  )

  return (
    <AccordionItemContext.Provider value={itemCtx}>
      <AccordionPrimitive.Item
        ref={itemRef}
        data-slot="accordion-item"
        value={value}
        className={cn(
          "transition-[background-color] duration-200 not-last:border-b not-last:border-border/60 data-open:bg-muted/35",
          className
        )}
        {...props}
      />
    </AccordionItemContext.Provider>
  )
}

function AccordionTrigger({
  className,
  children,
  ...props
}: AccordionPrimitive.Trigger.Props) {
  const { isOpen, disableMotion } = React.useContext(AccordionItemContext)
  const { disabled: globalDisabled } = useVelvetMotion()
  const isStatic = disableMotion || globalDisabled
  const spring = useVelvetSpring("gentle")

  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "group/accordion-trigger relative flex flex-1 cursor-pointer items-center justify-between gap-6 border border-transparent px-5 py-4 text-left text-sm font-medium transition-[color,background-color] duration-200 outline-none select-none hover:bg-muted/30 focus-visible:ring-3 focus-visible:ring-ring/40 aria-disabled:pointer-events-none aria-disabled:opacity-50",
          className
        )}
        {...props}
      >
        <span className="flex-1">{children}</span>
        <motion.span
          data-slot="accordion-trigger-icon"
          aria-hidden="true"
          animate={isStatic ? undefined : { rotate: isOpen ? 180 : 0 }}
          transition={spring}
          className={cn(
            "pointer-events-none ml-auto inline-flex size-5 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors group-hover/accordion-trigger:text-foreground",
            isStatic && isOpen && "rotate-180"
          )}
        >
          <ChevronDownIcon className="size-4" />
        </motion.span>
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

function AccordionPanelBody({
  className,
  children,
}: {
  className?: AccordionPrimitive.Panel.Props["className"]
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
      className="overflow-hidden will-change-[height,opacity]"
    >
      <div
        className={cn(
          "px-5 pt-0 pb-4 text-muted-foreground [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-3",
          typeof className === "string" ? className : undefined
        )}
      >
        <VelvetLayoutGuard locked={!settled}>{children}</VelvetLayoutGuard>
      </div>
    </motion.div>
  )
}

function AccordionContent({
  className,
  children,
  ...props
}: AccordionPrimitive.Panel.Props) {
  const { isOpen, disableMotion } = React.useContext(AccordionItemContext)
  const { disabled: globalDisabled } = useVelvetMotion()
  const isStatic = disableMotion || globalDisabled

  if (isStatic) {
    return (
      <AccordionPrimitive.Panel
        data-slot="accordion-content"
        className="overflow-hidden px-5 text-sm"
        {...props}
      >
        <div
          className={cn(
            "pt-0 pb-4 text-muted-foreground [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-3",
            className
          )}
        >
          {children}
        </div>
      </AccordionPrimitive.Panel>
    )
  }

  return (
    <AccordionPrimitive.Panel
      data-slot="accordion-content"
      keepMounted
      hidden={false}
      className="overflow-hidden text-sm"
      {...props}
    >
      <AnimatePresence initial={false}>
        {isOpen ? (
          <AccordionPanelBody key="accordion-panel-body" className={className}>
            {children}
          </AccordionPanelBody>
        ) : null}
      </AnimatePresence>
    </AccordionPrimitive.Panel>
  )
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
