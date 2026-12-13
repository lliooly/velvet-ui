"use client"

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { ChevronRightIcon, MoreHorizontalIcon } from "lucide-react"
import { motion } from "motion/react"

import {
  useVelvetMotion,
  useVelvetSpring,
} from "@/lib/motion"
import { cn } from "@/lib/utils"

function Breadcrumb({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      aria-label="breadcrumb"
      data-slot="breadcrumb"
      className={cn(className)}
      {...props}
    />
  )
}

function BreadcrumbList({ className, ...props }: React.ComponentProps<"ol">) {
  return (
    <ol
      data-slot="breadcrumb-list"
      className={cn(
        "flex flex-wrap items-center gap-1 text-sm wrap-break-word text-muted-foreground sm:gap-1.5",
        className
      )}
      {...props}
    />
  )
}

function BreadcrumbItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-item"
      className={cn("inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap", className)}
      {...props}
    />
  )
}

function BreadcrumbLink({
  className,
  render,
  disableMotion = false,
  ...props
}: useRender.ComponentProps<"a"> & { disableMotion?: boolean }) {
  const { disabled: globalDisabled } = useVelvetMotion()
  const isStatic = disableMotion || globalDisabled
  const spring = useVelvetSpring("snappy")

  return useRender({
    defaultTagName: "a",
    props: mergeProps<"a">(
      {
        className: cn(
          "inline-flex items-center rounded-full px-2 py-0.5 whitespace-nowrap transition-[color,background-color] duration-200 hover:bg-muted/70 hover:text-foreground",
          className
        ),
      },
      props
    ),
    render:
      render ??
      (isStatic ? undefined : (
        <motion.a
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          transition={spring}
        />
      )),
    state: {
      slot: "breadcrumb-link",
    },
  })
}

function BreadcrumbPage({
  className,
  children,
  disableMotion = false,
  ...props
}: React.ComponentProps<"span"> & { disableMotion?: boolean }) {
  const { disabled: globalDisabled } = useVelvetMotion()
  const isStatic = disableMotion || globalDisabled
  const spring = useVelvetSpring("gentle")

  if (isStatic) {
    return (
      <span
        data-slot="breadcrumb-page"
        role="link"
        aria-disabled="true"
        aria-current="page"
        className={cn("px-2 py-0.5 font-medium whitespace-nowrap text-foreground", className)}
        {...props}
      >
        {children}
      </span>
    )
  }

  return (
    <motion.span
      data-slot="breadcrumb-page"
      role="link"
      aria-disabled="true"
      aria-current="page"
      initial={{ opacity: 0, x: 4 }}
      animate={{ opacity: 1, x: 0 }}
      transition={spring}
      className={cn("px-2 py-0.5 font-medium text-foreground", className)}
      {...(props as React.ComponentProps<typeof motion.span>)}
    >
      {children}
    </motion.span>
  )
}

function BreadcrumbSeparator({
  children,
  className,
  ...props
}: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden="true"
      className={cn("text-muted-foreground/60 [&>svg]:size-3.5", className)}
      {...props}
    >
      {children ?? <ChevronRightIcon />}
    </li>
  )
}

function BreadcrumbEllipsis({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-ellipsis"
      role="presentation"
      aria-hidden="true"
      className={cn(
        "flex size-6 items-center justify-center rounded-full transition-[background-color,color] duration-150 hover:bg-muted/70 hover:text-foreground [&>svg]:size-4",
        className
      )}
      {...props}
    >
      <MoreHorizontalIcon />
      <span className="sr-only">More</span>
    </span>
  )
}

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
}
