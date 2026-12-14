"use client"

import * as React from "react"
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"
import { cva, type VariantProps } from "class-variance-authority"
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "motion/react"

import {
  isTouchPointer,
  useVelvetMotion,
  useVelvetSpring,
  useVelvetTransition,
  velvetDuration,
  velvetEase,
  velvetSprings,
  VelvetLayoutGuard,
} from "@/lib/motion"
import { cn } from "@/lib/utils"

interface TabEntry {
  value: unknown
  el: HTMLElement
}

interface TabsContextValue {
  activeValue: unknown
  selectValue: (nextValue: unknown) => void
  registerTab: (value: unknown, el: HTMLElement | null) => void
  getTabEntries: () => TabEntry[]
  orientation: "horizontal" | "vertical"
  disableMotion: boolean
}

const TabsContext = React.createContext<TabsContextValue | null>(null)

interface TabsListContextValue {
  variant: "default" | "line"
}

const TabsListContext = React.createContext<TabsListContextValue>({
  variant: "default",
})

function Tabs({
  className,
  orientation = "horizontal",
  value,
  defaultValue,
  onValueChange,
  disableMotion = false,
  ...props
}: TabsPrimitive.Root.Props & { disableMotion?: boolean }) {
  const [uncontrolledValue, setUncontrolledValue] = React.useState<unknown>(
    defaultValue ?? null
  )
  const isControlled = value !== undefined
  const activeValue = isControlled ? value : uncontrolledValue

  // Stable map from value -> HTMLElement for exact geometric indicator & drag scrubbing
  const tabMapRef = React.useRef<Map<unknown, HTMLElement>>(new Map())

  const handleValueChange = React.useCallback<
    NonNullable<TabsPrimitive.Root.Props["onValueChange"]>
  >(
    (nextValue, eventDetails) => {
      if (!isControlled) {
        setUncontrolledValue(nextValue)
      }
      onValueChange?.(nextValue, eventDetails)
    },
    [isControlled, onValueChange]
  )

  const selectValue = React.useCallback(
    (nextValue: unknown) => {
      if (nextValue === undefined || nextValue === activeValue) return
      if (!isControlled) {
        setUncontrolledValue(nextValue)
      }
      onValueChange?.(nextValue, {} as never)
    },
    [activeValue, isControlled, onValueChange]
  )

  const registerTab = React.useCallback(
    (tabValue: unknown, el: HTMLElement | null) => {
      if (el) {
        tabMapRef.current.set(tabValue, el)
      } else {
        tabMapRef.current.delete(tabValue)
      }
    },
    []
  )

  const getTabEntries = React.useCallback((): TabEntry[] => {
    const entries: TabEntry[] = []
    tabMapRef.current.forEach((el, val) => {
      if (el.isConnected) {
        entries.push({ value: val, el })
      }
    })
    return entries
  }, [])

  const ctxValue = React.useMemo<TabsContextValue>(
    () => ({
      activeValue,
      selectValue,
      registerTab,
      getTabEntries,
      orientation,
      disableMotion,
    }),
    [
      activeValue,
      selectValue,
      registerTab,
      getTabEntries,
      orientation,
      disableMotion,
    ]
  )

  return (
    <TabsContext.Provider value={ctxValue}>
      <TabsPrimitive.Root
        data-slot="tabs"
        data-orientation={orientation}
        orientation={orientation}
        value={activeValue}
        onValueChange={handleValueChange}
        className={cn(
          "group/tabs flex gap-2.5 data-horizontal:flex-col",
          className
        )}
        {...props}
      />
    </TabsContext.Provider>
  )
}

const tabsListVariants = cva(
  "group/tabs-list relative inline-flex h-10 w-fit touch-none items-center justify-center rounded-full p-1 text-muted-foreground select-none group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col group-data-vertical/tabs:rounded-2xl data-[variant=line]:rounded-none",
  {
    variants: {
      variant: {
        default:
          "border border-border/60 bg-muted/65 backdrop-blur-md dark:bg-muted/45",
        line: "gap-1 border-b border-border/60 bg-transparent px-0 pb-1.5 group-data-vertical/tabs:border-r group-data-vertical/tabs:border-b-0 group-data-vertical/tabs:pr-1.5 group-data-vertical/tabs:pb-0",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function TabsList({
  className,
  variant = "default",
  children,
  onPointerDown,
  ...props
}: TabsPrimitive.List.Props & VariantProps<typeof tabsListVariants>) {
  const tabsCtx = React.useContext(TabsContext)
  const { timeScale, disabled: globalDisabled } = useVelvetMotion()
  const resolvedVariant = variant ?? "default"
  const isLine = resolvedVariant === "line"
  const isVertical = tabsCtx?.orientation === "vertical"
  const isStatic = (tabsCtx?.disableMotion ?? false) || globalDisabled

  const listRef = React.useRef<HTMLDivElement | null>(null)
  const [measured, setMeasured] = React.useState(false)
  const hasInitializedRef = React.useRef(false)

  // Spring configuration synced to Velvet timeScale (only drives the inner thumb!)
  const thumbSpring = React.useMemo(() => {
    if (isStatic) return { stiffness: 1000, damping: 100, mass: 0.1 }
    const base = velvetSprings.gentle
    return {
      stiffness: base.stiffness * timeScale * timeScale,
      damping: base.damping * timeScale,
      mass: base.mass,
    }
  }, [isStatic, timeScale])

  const dragSpring = React.useMemo(() => {
    if (isStatic) return { stiffness: 1000, damping: 100, mass: 0.1 }
    return {
      stiffness: 420 * timeScale * timeScale,
      damping: 32 * timeScale,
      mass: 0.7,
    }
  }, [isStatic, timeScale])

  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const rawW = useMotionValue(0)
  const rawH = useMotionValue(0)
  const rawScale = useMotionValue(1)

  const [isDragging, setIsDragging] = React.useState(false)
  const activeSpring = isDragging ? dragSpring : thumbSpring

  const x = useSpring(rawX, activeSpring)
  const y = useSpring(rawY, activeSpring)
  const width = useSpring(rawW, thumbSpring)
  const height = useSpring(rawH, thumbSpring)
  const scale = useSpring(rawScale, thumbSpring)

  // Pointer-following frosted sheen inside the thumb itself
  const sheenX = useMotionValue(0)
  const sheenY = useMotionValue(0)
  const sheenRadius = useMotionValue(90)
  const sheenOpacity = useMotionValue(0)
  const smoothSheenOpacity = useSpring(sheenOpacity, {
    stiffness: 260,
    damping: 26,
  })
  const sheenBackground = useMotionTemplate`radial-gradient(${sheenRadius}px circle at ${sheenX}px ${sheenY}px, color-mix(in oklch, var(--foreground) 14%, white 86%), transparent 72%)`
  const touchPulseTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  )

  React.useEffect(() => {
    return () => {
      if (touchPulseTimerRef.current !== null) {
        clearTimeout(touchPulseTimerRef.current)
      }
    }
  }, [])

  const dragStateRef = React.useRef<{
    active: boolean
    moved: boolean
    isTouch: boolean
    pointerId: number | null
    downTime: number
    startPointer: number
    grabOffsetFromCenter: number
    thumbSize: number
    minOffset: number
    trackEnd: number
  }>({
    active: false,
    moved: false,
    isTouch: false,
    pointerId: null,
    downTime: 0,
    startPointer: 0,
    grabOffsetFromCenter: 0,
    thumbSize: 0,
    minOffset: 0,
    trackEnd: 0,
  })

  // Measure active tab geometry relative to TabsList (immune to transforms)
  const syncToActiveTab = React.useCallback(
    (jump = false) => {
      if (!tabsCtx || !listRef.current) return
      const entries = tabsCtx.getTabEntries()
      if (entries.length === 0) return

      const activeEntry =
        entries.find((e) => e.value === tabsCtx.activeValue) ?? entries[0]
      if (!activeEntry) return

      const el = activeEntry.el
      const targetX = el.offsetLeft
      const targetY = el.offsetTop
      const targetW = el.offsetWidth
      const targetH = el.offsetHeight

      if (jump || !hasInitializedRef.current) {
        hasInitializedRef.current = true
        rawX.jump(targetX)
        rawY.jump(targetY)
        rawW.jump(targetW)
        rawH.jump(targetH)
        x.jump(targetX)
        y.jump(targetY)
        width.jump(targetW)
        height.jump(targetH)
        setMeasured(true)
      } else {
        rawX.set(targetX)
        rawY.set(targetY)
        rawW.set(targetW)
        rawH.set(targetH)
        setMeasured(true)
      }
    },
    [tabsCtx, rawX, rawY, rawW, rawH, x, y, width, height]
  )

  React.useLayoutEffect(() => {
    if (dragStateRef.current.active) return
    syncToActiveTab(!hasInitializedRef.current)
  }, [
    tabsCtx?.activeValue,
    tabsCtx?.orientation,
    resolvedVariant,
    children,
    syncToActiveTab,
  ])

  React.useEffect(() => {
    const el = listRef.current
    if (!el) return

    const remeasure = () => {
      if (!dragStateRef.current.active) {
        syncToActiveTab(false)
      }
    }

    let ro: ResizeObserver | null = null
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(remeasure)
      ro.observe(el)
      tabsCtx?.getTabEntries().forEach((entry) => ro?.observe(entry.el))
    }

    // Re-measure whenever tab labels mutate (e.g. live i18n locale switching)
    let mo: MutationObserver | null = null
    if (typeof MutationObserver !== "undefined") {
      mo = new MutationObserver(() => {
        if (ro) {
          tabsCtx?.getTabEntries().forEach((entry) => ro?.observe(entry.el))
        }
        requestAnimationFrame(remeasure)
      })
      mo.observe(el, {
        childList: true,
        subtree: true,
        characterData: true,
      })
    }

    return () => {
      ro?.disconnect()
      mo?.disconnect()
    }
  }, [tabsCtx, syncToActiveTab])

  // Window pointer tracking while dragging the inner thumb
  React.useEffect(() => {
    if (!tabsCtx) return

    const handleWindowMove = (e: PointerEvent) => {
      const ds = dragStateRef.current
      if (!ds.active || !listRef.current) return
      if (ds.pointerId !== null && e.pointerId !== ds.pointerId) return

      const pointerCoord = isVertical ? e.clientY : e.clientX
      const delta = pointerCoord - ds.startPointer
      if (Math.abs(delta) > 3) {
        ds.moved = true
      }

      const listRect = listRef.current.getBoundingClientRect()
      const pointerInList = isVertical
        ? e.clientY - listRect.top
        : e.clientX - listRect.left
      const desiredCenter = pointerInList - ds.grabOffsetFromCenter

      // Find nearest tab by pointer-driven thumb center & dynamically adapt thumb size
      const entries = tabsCtx.getTabEntries()
      let currentThumbSize = ds.thumbSize
      if (entries.length > 0 && ds.moved) {
        let nearest = entries[0]
        let minDist = Infinity

        for (const entry of entries) {
          const entryCenter = isVertical
            ? entry.el.offsetTop + entry.el.offsetHeight / 2
            : entry.el.offsetLeft + entry.el.offsetWidth / 2
          const dist = Math.abs(desiredCenter - entryCenter)
          if (dist < minDist) {
            minDist = dist
            nearest = entry
          }
        }

        if (nearest) {
          currentThumbSize = isVertical
            ? nearest.el.offsetHeight
            : nearest.el.offsetWidth
          ds.thumbSize = currentThumbSize
          if (isVertical) {
            rawH.set(currentThumbSize)
          } else {
            rawW.set(currentThumbSize)
          }
          if (nearest.value !== tabsCtx.activeValue) {
            tabsCtx.selectValue(nearest.value)
          }
        }
      }

      const maxOffset = Math.max(ds.minOffset, ds.trackEnd - currentThumbSize)
      const rawPos = desiredCenter - currentThumbSize / 2
      // Smooth rubber-band clamping at the two ends of the track (±4px max)
      const rubber = 4
      let clamped = rawPos
      if (rawPos < ds.minOffset) {
        clamped =
          ds.minOffset - rubber * Math.tanh((ds.minOffset - rawPos) / 20)
      } else if (rawPos > maxOffset) {
        clamped =
          maxOffset + rubber * Math.tanh((rawPos - maxOffset) / 20)
      }

      if (isVertical) {
        rawY.set(clamped)
      } else {
        rawX.set(clamped)
      }

      // Update thumb sheen relative to thumb position
      sheenX.set(e.clientX - listRect.left - rawX.get())
      sheenY.set(e.clientY - listRect.top - rawY.get())
    }

    const handleWindowUp = (e: PointerEvent) => {
      const ds = dragStateRef.current
      if (!ds.active) return
      if (ds.pointerId !== null && e.pointerId !== ds.pointerId) return

      const wasTouch = ds.isTouch
      const wasMoved = ds.moved
      const downTime = ds.downTime
      const isCancel = e.type === "pointercancel"

      ds.active = false
      ds.moved = false
      ds.isTouch = false
      ds.pointerId = null
      setIsDragging(false)
      syncToActiveTab(false)

      if (wasTouch && !wasMoved && !isCancel) {
        const minPulseMs = Math.round(110 / Math.max(0.25, timeScale))
        const remaining = minPulseMs - (performance.now() - downTime)
        if (remaining > 16) {
          if (touchPulseTimerRef.current !== null) {
            clearTimeout(touchPulseTimerRef.current)
          }
          touchPulseTimerRef.current = setTimeout(() => {
            touchPulseTimerRef.current = null
            if (!dragStateRef.current.active) {
              rawScale.set(1)
              sheenOpacity.set(0)
            }
          }, Math.round(remaining))
          return
        }
      }

      rawScale.set(1)
      sheenOpacity.set(0)
    }

    window.addEventListener("pointermove", handleWindowMove, { passive: true })
    window.addEventListener("pointerup", handleWindowUp)
    window.addEventListener("pointercancel", handleWindowUp)
    return () => {
      window.removeEventListener("pointermove", handleWindowMove)
      window.removeEventListener("pointerup", handleWindowUp)
      window.removeEventListener("pointercancel", handleWindowUp)
    }
  }, [
    tabsCtx,
    isVertical,
    rawX,
    rawY,
    rawW,
    rawH,
    rawScale,
    sheenX,
    sheenY,
    sheenOpacity,
    syncToActiveTab,
    timeScale,
  ])

  const handleListPointerDown: NonNullable<
    TabsPrimitive.List.Props["onPointerDown"]
  > = (e) => {
    onPointerDown?.(e)
    if (isStatic || !tabsCtx || !listRef.current) return

    const entries = tabsCtx.getTabEntries()
    if (entries.length === 0) return

    // Determine which tab was pressed (if clicking an inactive tab, snap thumb target to it)
    const clickedTrigger = (e.target as HTMLElement).closest(
      "[data-slot=tabs-trigger]"
    ) as HTMLElement | null
    const activeEntry =
      entries.find((entry) => entry.el === clickedTrigger) ??
      entries.find((entry) => entry.value === tabsCtx.activeValue) ??
      entries[0]

    if (!activeEntry) return

    const offsets = entries.map((entry) =>
      isVertical ? entry.el.offsetTop : entry.el.offsetLeft
    )
    const maxEnds = entries.map((entry) =>
      isVertical
        ? entry.el.offsetTop + entry.el.offsetHeight
        : entry.el.offsetLeft + entry.el.offsetWidth
    )

    const thumbSize = isVertical
      ? activeEntry.el.offsetHeight
      : activeEntry.el.offsetWidth
    const startOffset = isVertical
      ? activeEntry.el.offsetTop
      : activeEntry.el.offsetLeft
    const minOffset = Math.min(...offsets)
    const trackEnd = Math.max(...maxEnds)

    const listRect = listRef.current.getBoundingClientRect()
    const pointerInList = isVertical
      ? e.clientY - listRect.top
      : e.clientX - listRect.left
    const grabOffsetFromCenter = pointerInList - (startOffset + thumbSize / 2)

    const touch = isTouchPointer(e)
    if (touchPulseTimerRef.current !== null) {
      clearTimeout(touchPulseTimerRef.current)
      touchPulseTimerRef.current = null
    }

    dragStateRef.current = {
      active: true,
      moved: false,
      isTouch: touch,
      pointerId: e.pointerId,
      downTime: performance.now(),
      startPointer: isVertical ? e.clientY : e.clientX,
      grabOffsetFromCenter,
      thumbSize,
      minOffset,
      trackEnd,
    }

    setIsDragging(true)
    rawScale.set(isLine ? 1.015 : 1.045)

    // If pressing an inactive tab, immediately glide the thumb under the finger
    if (activeEntry.value !== tabsCtx.activeValue) {
      tabsCtx.selectValue(activeEntry.value)
      if (isVertical) {
        rawY.set(startOffset)
        rawH.set(thumbSize)
      } else {
        rawX.set(startOffset)
        rawW.set(thumbSize)
      }
    }

    sheenRadius.set(touch ? 125 : 90)
    sheenX.set(e.clientX - listRect.left - startOffset)
    sheenY.set(e.clientY - listRect.top - (isVertical ? startOffset : activeEntry.el.offsetTop))
    sheenOpacity.set(0.28)
  }

  const listCtx = React.useMemo(
    () => ({ variant: resolvedVariant }),
    [resolvedVariant]
  )

  return (
    <TabsListContext.Provider value={listCtx}>
      <TabsPrimitive.List
        ref={listRef}
        data-slot="tabs-list"
        data-variant={resolvedVariant}
        onPointerDown={handleListPointerDown}
        className={cn(tabsListVariants({ variant: resolvedVariant }), className)}
        {...props}
      >
        {/* Independent Frosted Sliding Thumb — outer TabsList stays completely stationary */}
        {measured && !isLine ? (
          <motion.span
            data-slot="tabs-indicator"
            aria-hidden="true"
            style={{
              x,
              y,
              width,
              height,
              scale,
            }}
            className={cn(
              "pointer-events-none absolute top-0 left-0 z-0 overflow-hidden rounded-full border border-border/65 bg-background/95 shadow-[0_2px_10px_-2px_rgba(0,0,0,0.12)] backdrop-blur-md will-change-transform dark:border-border/85 dark:bg-card/92",
              isVertical && "rounded-[13px]"
            )}
          >
            {!isStatic ? (
              <motion.span
                aria-hidden="true"
                style={{
                  background: sheenBackground,
                  opacity: smoothSheenOpacity,
                }}
                className="pointer-events-none absolute inset-0 rounded-[inherit]"
              />
            ) : null}
          </motion.span>
        ) : null}

        {measured && isLine ? (
          <motion.span
            data-slot="tabs-indicator"
            aria-hidden="true"
            style={
              isVertical
                ? { y, height, scale }
                : { x, width, scale }
            }
            className={cn(
              "pointer-events-none absolute z-0 rounded-full bg-foreground will-change-transform",
              isVertical
                ? "top-0 -right-px w-0.5"
                : "-bottom-px left-0 h-0.5"
            )}
          />
        ) : null}

        {children}
      </TabsPrimitive.List>
    </TabsListContext.Provider>
  )
}

function TabsTrigger({
  className,
  children,
  value,
  ...props
}: TabsPrimitive.Tab.Props) {
  const tabsCtx = React.useContext(TabsContext)
  const triggerRef = React.useRef<HTMLButtonElement | null>(null)

  React.useLayoutEffect(() => {
    if (!tabsCtx) return
    const el = triggerRef.current
    tabsCtx.registerTab(value, el)
    return () => {
      tabsCtx.registerTab(value, null)
    }
  }, [tabsCtx, value])

  return (
    <TabsPrimitive.Tab
      ref={triggerRef}
      data-slot="tabs-trigger"
      value={value}
      className={cn(
        "relative z-10 inline-flex h-full flex-auto shrink-0 cursor-pointer touch-none items-center justify-center gap-2 rounded-full border border-transparent px-3.5 py-1 text-sm font-medium whitespace-nowrap text-foreground/65 transition-[color] duration-200 outline-none select-none group-data-vertical/tabs:h-auto group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start group-data-vertical/tabs:rounded-[13px] group-data-vertical/tabs:px-3 group-data-vertical/tabs:py-1.5 hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-active:text-foreground dark:text-muted-foreground dark:hover:text-foreground dark:data-active:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <span className="relative z-10 inline-flex items-center gap-2">
        {children}
      </span>
    </TabsPrimitive.Tab>
  )
}

function TabsContent({
  className,
  children,
  disableMotion: localDisableMotion = false,
  ...props
}: TabsPrimitive.Panel.Props & { disableMotion?: boolean }) {
  const tabsCtx = React.useContext(TabsContext)
  const isStatic = localDisableMotion || (tabsCtx?.disableMotion ?? false)
  const isVertical = tabsCtx?.orientation === "vertical"
  const spring = useVelvetSpring("gentle")
  const opacityTransition = useVelvetTransition({
    duration: velvetDuration.fast,
    ease: velvetEase,
  })

  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn("flex-1 text-sm outline-none", className)}
      render={
        isStatic ? undefined : (
          <motion.div
            initial={{
              opacity: 0,
              y: isVertical ? 0 : 6,
              x: isVertical ? 6 : 0,
            }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{
              x: spring,
              y: spring,
              opacity: opacityTransition,
            }}
          />
        )
      }
      {...props}
    >
      <VelvetLayoutGuard locked={false}>{children}</VelvetLayoutGuard>
    </TabsPrimitive.Panel>
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants }
