"use client"

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { motion } from "motion/react"

import {
  useLiquidInteraction,
  VelvetGroupMotionContext,
} from "@/lib/motion"
import { cn } from "@/lib/utils"
import { Separator } from "@/components/ui/separator"

const buttonGroupVariants = cva(
  "relative flex w-fit items-stretch overflow-hidden rounded-4xl select-none *:focus-visible:relative *:focus-visible:z-10 has-[>[data-slot=button-group]]:gap-2 has-[>[data-slot=button-group]]:overflow-visible has-[>[data-variant=outline]]:*:data-[slot=input-group]:border-border has-[>[data-variant=outline]]:*:data-[slot=select-trigger]:border-border has-[>[data-variant=outline]]:[&>[data-slot=input-group]:has(:focus-visible)]:border-ring has-[>[data-variant=outline]]:[&>[data-slot=select-trigger]:focus-visible]:border-ring has-[select[aria-hidden=true]:last-child]:[&>[data-slot=select-trigger]:last-of-type]:rounded-r-4xl [&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit [&>input]:flex-1 has-[>[data-variant=outline]]:[&>input]:border-border has-[>[data-variant=outline]]:[&>input:focus-visible]:border-ring",
  {
    variants: {
      orientation: {
        horizontal:
          "*:data-slot:rounded-r-none [&>[data-slot]:not(:has(~[data-slot]))]:rounded-r-4xl! [&>[data-slot]~[data-slot]]:rounded-l-none [&>[data-slot]~[data-slot]]:border-l-0",
        vertical:
          "flex-col *:data-slot:rounded-b-none [&>[data-slot]:not(:has(~[data-slot]))]:rounded-b-4xl! [&>[data-slot]~[data-slot]]:rounded-t-none [&>[data-slot]~[data-slot]]:border-t-0",
      },
    },
    defaultVariants: {
      orientation: "horizontal",
    },
  }
)

function ButtonGroup({
  className,
  orientation,
  disableMotion = false,
  children,
  style,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof buttonGroupVariants> & { disableMotion?: boolean }) {
  const liquid = useLiquidInteraction({
    disabled: disableMotion,
    pressScale: 1.024,
    maxDrag: 5,
    dragFactor: 0.14,
    sheenSize: 130,
    sheenOpacity: 0.18,
  })

  if (liquid.isStatic) {
    return (
      <VelvetGroupMotionContext.Provider value={true}>
        <div
          role="group"
          data-slot="button-group"
          data-orientation={orientation}
          style={style}
          onPointerEnter={onPointerEnter}
          onPointerMove={onPointerMove}
          onPointerLeave={onPointerLeave}
          onPointerDown={onPointerDown}
          className={cn(buttonGroupVariants({ orientation }), className)}
          {...props}
        >
          {children}
        </div>
      </VelvetGroupMotionContext.Provider>
    )
  }

  return (
    <VelvetGroupMotionContext.Provider value={true}>
      <motion.div
        role="group"
        data-slot="button-group"
        data-orientation={orientation}
        style={{ ...liquid.motionStyle, ...style }}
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
        className={cn(buttonGroupVariants({ orientation }), className)}
        {...(props as React.ComponentProps<typeof motion.div>)}
      >
        <motion.span
          aria-hidden="true"
          style={liquid.sheenStyle}
          className="pointer-events-none absolute inset-0 z-20 rounded-[inherit]"
        />
        {children}
      </motion.div>
    </VelvetGroupMotionContext.Provider>
  )
}

function ButtonGroupText({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "flex items-center gap-2 rounded-4xl border border-border/80 bg-muted/70 px-3 text-sm font-medium backdrop-blur-md [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
          className
        ),
      },
      props
    ),
    render,
    state: {
      slot: "button-group-text",
    },
  })
}

function ButtonGroupSeparator({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="button-group-separator"
      orientation={orientation}
      className={cn(
        "relative self-stretch bg-input data-horizontal:mx-px data-horizontal:w-auto data-vertical:my-px data-vertical:h-auto",
        className
      )}
      {...props}
    />
  )
}

export {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
  buttonGroupVariants,
}
