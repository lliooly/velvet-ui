"use client"

import * as React from "react"
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "lucide-react"
import { LayoutGroup, motion } from "motion/react"
import {
  DayPicker,
  getDefaultClassNames,
  type ChevronProps,
  type DayButtonProps,
  type Locale,
  type RootProps,
  type WeekNumberProps,
} from "react-day-picker"

import {
  isFocusVisible,
  isTouchPointer,
  useVelvetLayoutEnabled,
  useVelvetSpring,
} from "@/lib/motion"
import { cn } from "@/lib/utils"
import { type Button, buttonVariants } from "@/components/ui/button"

interface CalendarMotionContextValue {
  hoveredKey: string | null
  setHoveredKey: (key: string | null) => void
  hoverLayoutId: string
  selectedLayoutId: string
  locale?: Partial<Locale>
}

const CalendarMotionContext =
  React.createContext<CalendarMotionContextValue | null>(null)

function CalendarRoot({ className, rootRef, ...props }: RootProps) {
  const ctx = React.useContext(CalendarMotionContext)
  return (
    <div
      data-slot="calendar"
      ref={rootRef}
      onPointerLeave={() => ctx?.setHoveredKey(null)}
      className={cn(className)}
      {...props}
    />
  )
}

function CalendarChevron({ className, orientation, ...props }: ChevronProps) {
  if (orientation === "left") {
    return <ChevronLeftIcon className={cn("size-4", className)} {...props} />
  }
  if (orientation === "right") {
    return <ChevronRightIcon className={cn("size-4", className)} {...props} />
  }
  return <ChevronDownIcon className={cn("size-4", className)} {...props} />
}

function CalendarWeekNumber({ children, ...props }: WeekNumberProps) {
  return (
    <td {...props}>
      <div className="flex size-(--cell-size) items-center justify-center text-center">
        {children}
      </div>
    </td>
  )
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  locale: localeProp,
  children,
  onPointerMove,
  onFocus,
  ...props
}: DayButtonProps & { locale?: Partial<Locale> }) {
  const ctx = React.useContext(CalendarMotionContext)
  const locale = localeProp ?? ctx?.locale
  const defaultClassNames = getDefaultClassNames()
  const layoutEnabled = useVelvetLayoutEnabled()
  const gentle = useVelvetSpring("gentle")

  const ref = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])

  const dayKey = `${day.date.getFullYear()}-${day.date.getMonth()}-${day.date.getDate()}`
  const isSelectedSingle = Boolean(
    modifiers.selected &&
      !modifiers.range_start &&
      !modifiers.range_end &&
      !modifiers.range_middle
  )
  const isRangeEdge = Boolean(modifiers.range_start || modifiers.range_end)
  const isHovered = ctx?.hoveredKey === dayKey && !modifiers.disabled

  return (
    <button
      ref={ref}
      type="button"
      data-slot="calendar-day-button"
      data-day={day.date.toLocaleDateString(locale?.code)}
      data-selected-single={isSelectedSingle}
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      onPointerMove={(e) => {
        if (!modifiers.disabled && !isTouchPointer(e)) {
          ctx?.setHoveredKey(dayKey)
        }
        onPointerMove?.(e)
      }}
      onFocus={(e) => {
        if (!modifiers.disabled && isFocusVisible(e.currentTarget)) {
          ctx?.setHoveredKey(dayKey)
        }
        onFocus?.(e)
      }}
      className={cn(
        "relative isolate z-10 flex aspect-square size-auto w-full min-w-(--cell-size) cursor-pointer flex-col items-center justify-center gap-1 rounded-full border-0 text-sm leading-none font-normal transition-[color] duration-150 outline-none select-none disabled:pointer-events-none disabled:opacity-40 group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10 group-data-[focused=true]/day:ring-[3px] group-data-[focused=true]/day:ring-ring/50 data-[range-end=true]:rounded-r-full data-[range-end=true]:text-primary-foreground data-[range-middle=true]:rounded-none data-[range-middle=true]:bg-muted data-[range-middle=true]:text-foreground data-[range-start=true]:rounded-l-full data-[range-start=true]:text-primary-foreground data-[selected-single=true]:font-medium data-[selected-single=true]:text-primary-foreground [&>span]:text-xs",
        defaultClassNames.day,
        className
      )}
      {...props}
    >
      {/* Gliding hover pill across candidate dates (DocsSidebar / Select style) */}
      {isHovered && !isSelectedSingle && !isRangeEdge ? (
        <motion.span
          aria-hidden="true"
          layoutId={layoutEnabled ? ctx?.hoverLayoutId : undefined}
          transition={gentle}
          className="pointer-events-none absolute inset-0.5 rounded-full bg-accent/90 ring-1 ring-border/70"
        />
      ) : null}

      {/* Selected date pill with smooth spring glide / pop */}
      {isSelectedSingle ? (
        <motion.span
          aria-hidden="true"
          layoutId={layoutEnabled ? ctx?.selectedLayoutId : undefined}
          transition={gentle}
          className="pointer-events-none absolute inset-0.5 rounded-full bg-primary shadow-[0_2px_8px_rgba(0,0,0,0.14)]"
        />
      ) : null}

      {isRangeEdge ? (
        <motion.span
          aria-hidden="true"
          initial={layoutEnabled ? { scale: 0.8, opacity: 0 } : false}
          animate={{ scale: 1, opacity: 1 }}
          transition={gentle}
          className="pointer-events-none absolute inset-0.5 rounded-full bg-primary"
        />
      ) : null}

      <span className="relative z-10 inline-flex items-center justify-center">
        {children}
      </span>
    </button>
  )
}

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = "label",
  buttonVariant = "ghost",
  locale,
  formatters,
  components,
  ...props
}: React.ComponentProps<typeof DayPicker> & {
  buttonVariant?: React.ComponentProps<typeof Button>["variant"]
}) {
  const defaultClassNames = getDefaultClassNames()
  const calendarId = React.useId()
  const [hoveredKey, setHoveredKey] = React.useState<string | null>(null)

  const motionCtx = React.useMemo<CalendarMotionContextValue>(
    () => ({
      hoveredKey,
      setHoveredKey,
      hoverLayoutId: `velvet-cal-hover-${calendarId}`,
      selectedLayoutId: `velvet-cal-selected-${calendarId}`,
      locale,
    }),
    [hoveredKey, calendarId, locale]
  )

  const mergedComponents = React.useMemo(
    () => ({
      Root: CalendarRoot,
      Chevron: CalendarChevron,
      DayButton: CalendarDayButton,
      WeekNumber: CalendarWeekNumber,
      ...components,
    }),
    [components]
  )

  return (
    <LayoutGroup id={`velvet-calendar-${calendarId}`} inherit={false}>
      <CalendarMotionContext.Provider value={motionCtx}>
        <DayPicker
          showOutsideDays={showOutsideDays}
          className={cn(
            "group/calendar rounded-3xl border border-border/80 bg-card/85 p-3.5 backdrop-blur-md [--cell-radius:var(--radius-4xl)] [--cell-size:--spacing(9)] in-data-[slot=card-content]:border-0 in-data-[slot=card-content]:bg-transparent in-data-[slot=card-content]:p-0 in-data-[slot=card-content]:backdrop-blur-none in-data-[slot=popover-content]:border-0 in-data-[slot=popover-content]:bg-transparent in-data-[slot=popover-content]:p-0 in-data-[slot=popover-content]:backdrop-blur-none",
            String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`,
            String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`,
            className
          )}
          captionLayout={captionLayout}
          locale={locale}
          formatters={{
            formatMonthDropdown: (date) =>
              date.toLocaleString(locale?.code, { month: "short" }),
            ...formatters,
          }}
          classNames={{
            root: cn("w-fit", defaultClassNames.root),
            months: cn(
              "relative flex flex-col gap-4 md:flex-row",
              defaultClassNames.months
            ),
            month: cn("flex w-full flex-col gap-4", defaultClassNames.month),
            nav: cn(
              "absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1",
              defaultClassNames.nav
            ),
            button_previous: cn(
              buttonVariants({ variant: buttonVariant }),
              "size-(--cell-size) p-0 select-none aria-disabled:opacity-50",
              defaultClassNames.button_previous
            ),
            button_next: cn(
              buttonVariants({ variant: buttonVariant }),
              "size-(--cell-size) p-0 select-none aria-disabled:opacity-50",
              defaultClassNames.button_next
            ),
            month_caption: cn(
              "flex h-(--cell-size) w-full items-center justify-center px-(--cell-size)",
              defaultClassNames.month_caption
            ),
            dropdowns: cn(
              "flex h-(--cell-size) w-full items-center justify-center gap-1.5 text-sm font-medium",
              defaultClassNames.dropdowns
            ),
            dropdown_root: cn(
              "relative rounded-(--cell-radius)",
              defaultClassNames.dropdown_root
            ),
            dropdown: cn(
              "absolute inset-0 bg-popover opacity-0",
              defaultClassNames.dropdown
            ),
            caption_label: cn(
              "font-medium select-none",
              captionLayout === "label"
                ? "text-sm"
                : "flex items-center gap-1 rounded-(--cell-radius) text-sm [&>svg]:size-3.5 [&>svg]:text-muted-foreground",
              defaultClassNames.caption_label
            ),
            month_grid: cn("w-full border-collapse", defaultClassNames.month_grid),
            weekdays: cn("flex", defaultClassNames.weekdays),
            weekday: cn(
              "flex-1 rounded-(--cell-radius) text-[0.8rem] font-normal text-muted-foreground select-none",
              defaultClassNames.weekday
            ),
            week: cn("mt-1.5 flex w-full", defaultClassNames.week),
            week_number_header: cn(
              "w-(--cell-size) select-none",
              defaultClassNames.week_number_header
            ),
            week_number: cn(
              "text-[0.8rem] text-muted-foreground select-none",
              defaultClassNames.week_number
            ),
            day: cn(
              "group/day relative aspect-square h-full w-full rounded-(--cell-radius) p-0 text-center select-none",
              defaultClassNames.day
            ),
            range_start: cn(
              "relative isolate z-0 rounded-l-(--cell-radius) bg-muted/70 after:absolute after:inset-y-0 after:right-0 after:w-4 after:bg-muted/70",
              defaultClassNames.range_start
            ),
            range_middle: cn("rounded-none", defaultClassNames.range_middle),
            range_end: cn(
              "relative isolate z-0 rounded-r-(--cell-radius) bg-muted/70 after:absolute after:inset-y-0 after:left-0 after:w-4 after:bg-muted/70",
              defaultClassNames.range_end
            ),
            today: cn(
              "rounded-full font-semibold text-foreground ring-1 ring-border/80 ring-inset",
              defaultClassNames.today
            ),
            outside: cn(
              "text-muted-foreground/60 aria-selected:text-muted-foreground",
              defaultClassNames.outside
            ),
            disabled: cn(
              "text-muted-foreground opacity-45",
              defaultClassNames.disabled
            ),
            hidden: cn("invisible", defaultClassNames.hidden),
            ...classNames,
          }}
          components={mergedComponents}
          {...props}
        />
      </CalendarMotionContext.Provider>
    </LayoutGroup>
  )
}

export { Calendar, CalendarDayButton }
