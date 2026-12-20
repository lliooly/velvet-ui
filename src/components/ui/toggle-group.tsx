"use client"

import * as React from "react"
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group"
import { type VariantProps } from "class-variance-authority"
import { AnimatePresence, LayoutGroup, motion } from "motion/react"

import {
  useLiquidInteraction,
  useVelvetLayoutEnabled,
  useVelvetMotion,
  useVelvetSpring,
} from "@/lib/motion"
import { cn } from "@/lib/utils"
import { toggleVariants } from "@/components/ui/toggle"

const ToggleGroupContext = React.createContext<
  VariantProps<typeof toggleVariants> & {
    spacing?: number
    orientation?: "horizontal" | "vertical"
    multiple?: boolean
    indicatorId?: string
    disableMotion?: boolean
  }
>({
  size: "default",
  variant: "default",
  spacing: 2,
  orientation: "horizontal",
  multiple: false,
})

export interface ToggleGroupProps
  extends ToggleGroupPrimitive.Props,
    VariantProps<typeof toggleVariants> {
  spacing?: number
  orientation?: "horizontal" | "vertical"
  disableMotion?: boolean
}

function ToggleGroup({
  className,
  variant,
  size,
  spacing = 2,
  orientation = "horizontal",
  multiple = false,
  disableMotion = false,
  children,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  ...props
}: ToggleGroupProps) {
  const indicatorId = React.useId()

  // Single-select segmented group gets tactile press-lift + bounded drag + frosted sheen on the whole bar
  const groupLiquid = useLiquidInteraction({
    disabled: disableMotion || multiple,
    pressScale: 1.024,
    maxDrag: 6,
    dragFactor: 0.14,
    sheenSize: 130,
    sheenOpacity: 0.18,
  })

  return (
    <ToggleGroupPrimitive
      data-slot="toggle-group"
      data-variant={variant}
      data-size={size}
      data-spacing={spacing}
      data-orientation={orientation}
      multiple={multiple}
      render={
        !multiple && !groupLiquid.isStatic ? (
          <motion.div style={groupLiquid.motionStyle} />
        ) : undefined
      }
      onPointerEnter={(e) => {
        if (!multiple) groupLiquid.handlers.onPointerEnter(e)
        onPointerEnter?.(e)
      }}
      onPointerMove={(e) => {
        if (!multiple) groupLiquid.handlers.onPointerMove(e)
        onPointerMove?.(e)
      }}
      onPointerLeave={(e) => {
        if (!multiple) groupLiquid.handlers.onPointerLeave()
        onPointerLeave?.(e)
      }}
      onPointerDown={(e) => {
        if (!multiple) groupLiquid.handlers.onPointerDown(e)
        onPointerDown?.(e)
      }}
      style={{ "--gap": spacing } as React.CSSProperties}
      className={cn(
        "group/toggle-group relative flex w-fit flex-row items-center gap-[--spacing(var(--gap))] select-none data-[spacing=0]:data-[variant=outline]:overflow-hidden data-[spacing=0]:data-[variant=outline]:rounded-3xl data-vertical:flex-col data-vertical:items-stretch",
        className
      )}
      {...props}
    >
      {!multiple && !groupLiquid.isStatic ? (
        <motion.span
          aria-hidden="true"
          style={groupLiquid.sheenStyle}
          className="pointer-events-none absolute inset-0 z-20 rounded-[inherit]"
        />
      ) : null}
      <LayoutGroup id={`toggle-group-${indicatorId}`} inherit={false}>
        <ToggleGroupContext.Provider
          value={{
            variant,
            size,
            spacing,
            orientation,
            multiple,
            indicatorId,
            disableMotion,
          }}
        >
          {children}
        </ToggleGroupContext.Provider>
      </LayoutGroup>
    </ToggleGroupPrimitive>
  )
}

function ToggleGroupItem({
  className,
  children,
  variant = "default",
  size = "default",
  disabled,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleVariants>) {
  const context = React.useContext(ToggleGroupContext)
  const { disabled: globalDisabled } = useVelvetMotion()
  const gentle = useVelvetSpring("gentle")

  const isStatic = context.disableMotion || globalDisabled || Boolean(disabled)
  const layoutEnabled = useVelvetLayoutEnabled(isStatic)
  const isMultiple = Boolean(context.multiple)
  const useSharedPill = !isMultiple && layoutEnabled && !!context.indicatorId

  // Multiple selection items get individual tactile lift + bounded drag + pointer sheen
  const liquid = useLiquidInteraction({
    disabled: isStatic || !isMultiple,
    pressScale: 1.038,
    maxDrag: 6,
    dragFactor: 0.14,
    sheenSize: 90,
    sheenOpacity: 0.18,
  })

  return (
    <TogglePrimitive
      data-slot="toggle-group-item"
      data-variant={context.variant || variant}
      data-size={context.size || size}
      data-spacing={context.spacing}
      disabled={disabled}
      onPointerEnter={(e) => {
        if (isMultiple) liquid.handlers.onPointerEnter(e)
        onPointerEnter?.(e)
      }}
      onPointerMove={(e) => {
        if (isMultiple) liquid.handlers.onPointerMove(e)
        onPointerMove?.(e)
      }}
      onPointerLeave={(e) => {
        if (isMultiple) liquid.handlers.onPointerLeave()
        onPointerLeave?.(e)
      }}
      onPointerDown={(e) => {
        if (isMultiple) liquid.handlers.onPointerDown(e)
        onPointerDown?.(e)
      }}
      render={(buttonProps, state) => (
        <motion.button
          {...(buttonProps as React.ComponentProps<typeof motion.button>)}
          style={
            isMultiple && liquid.motionStyle
              ? { ...buttonProps.style, ...liquid.motionStyle }
              : buttonProps.style
          }
          transition={gentle}
        >
          {isMultiple && !isStatic ? (
            <motion.span
              aria-hidden="true"
              style={liquid.sheenStyle}
              className="pointer-events-none absolute inset-0 rounded-[inherit]"
            />
          ) : null}

          {useSharedPill ? (
            state.pressed ? (
              <motion.span
                layoutId={`toggle-group-pill-${context.indicatorId}`}
                transition={gentle}
                className="pointer-events-none absolute inset-0 rounded-[inherit] bg-muted"
              />
            ) : null
          ) : (
            <AnimatePresence initial={false}>
              {state.pressed ? (
                <motion.span
                  initial={isStatic ? false : { opacity: 0, scale: 0.88 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={isStatic ? undefined : { opacity: 0, scale: 0.88 }}
                  transition={isStatic ? { duration: 0 } : gentle}
                  className="pointer-events-none absolute inset-0 rounded-[inherit] bg-muted"
                />
              ) : null}
            </AnimatePresence>
          )}
          <span className="relative z-10 inline-flex items-center justify-center gap-1">
            {children}
          </span>
        </motion.button>
      )}
      className={cn(
        "relative shrink-0 aria-pressed:bg-transparent group-data-[spacing=0]/toggle-group:rounded-none group-data-[spacing=0]/toggle-group:px-3 group-data-[spacing=0]/toggle-group:shadow-none focus:z-10 focus-visible:z-10 group-data-[spacing=0]/toggle-group:has-data-[icon=inline-end]:pr-2.5 group-data-[spacing=0]/toggle-group:has-data-[icon=inline-start]:pl-2.5 group-data-horizontal/toggle-group:data-[spacing=0]:first-of-type:rounded-l-3xl group-data-vertical/toggle-group:data-[spacing=0]:first-of-type:rounded-t-3xl group-data-horizontal/toggle-group:data-[spacing=0]:last-of-type:rounded-r-3xl group-data-vertical/toggle-group:data-[spacing=0]:last-of-type:rounded-b-3xl group-data-horizontal/toggle-group:data-[spacing=0]:data-[variant=outline]:border-l-0 group-data-vertical/toggle-group:data-[spacing=0]:data-[variant=outline]:border-t-0 group-data-horizontal/toggle-group:data-[spacing=0]:data-[variant=outline]:first-of-type:border-l group-data-vertical/toggle-group:data-[spacing=0]:data-[variant=outline]:first-of-type:border-t",
        toggleVariants({
          variant: context.variant || variant,
          size: context.size || size,
        }),
        className
      )}
      {...props}
    />
  )
}

export { ToggleGroup, ToggleGroupItem }
