"use client"

import * as React from "react"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  MoreHorizontalIcon,
} from "lucide-react"
import { LayoutGroup, motion } from "motion/react"

import {
  useVelvetLayoutEnabled,
  useVelvetSpring,
} from "@/lib/motion"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

const PaginationLayoutContext = React.createContext<string | null>(null)

function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      role="navigation"
      aria-label="pagination"
      data-slot="pagination"
      className={cn("mx-auto flex w-full justify-center", className)}
      {...props}
    />
  )
}

function PaginationContent({
  className,
  children,
  ...props
}: React.ComponentProps<"ul">) {
  const id = React.useId()

  return (
    <LayoutGroup id={`velvet-pagination-group-${id}`} inherit={false}>
      <PaginationLayoutContext.Provider value={`velvet-pagination-${id}`}>
        <ul
          data-slot="pagination-content"
          className={cn("flex items-center gap-1", className)}
          {...props}
        >
          {children}
        </ul>
      </PaginationLayoutContext.Provider>
    </LayoutGroup>
  )
}

function PaginationItem({
  className,
  ...props
}: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="pagination-item"
      className={cn("relative", className)}
      {...props}
    />
  )
}

type PaginationLinkProps = {
  isActive?: boolean
} & Pick<React.ComponentProps<typeof Button>, "size"> &
  React.ComponentProps<"a">

function PaginationLink({
  className,
  isActive,
  size = "icon",
  children,
  ...props
}: PaginationLinkProps) {
  const layoutId = React.useContext(PaginationLayoutContext)
  const layoutEnabled = useVelvetLayoutEnabled()
  const spring = useVelvetSpring("velvet")

  return (
    <div className="relative">
      {isActive && layoutId ? (
        <motion.span
          aria-hidden="true"
          layoutId={layoutEnabled ? layoutId : undefined}
          transition={spring}
          className="pointer-events-none absolute inset-0 rounded-full border border-border/80 bg-background/95 shadow-[0_1px_6px_rgba(0,0,0,0.06)] backdrop-blur-sm dark:bg-card/90"
        />
      ) : null}
      <Button
        variant="ghost"
        size={size}
        className={cn(
          "relative z-10",
          isActive &&
            "font-semibold text-foreground hover:bg-transparent dark:hover:bg-transparent",
          className
        )}
        nativeButton={false}
        render={
          <a
            aria-current={isActive ? "page" : undefined}
            data-slot="pagination-link"
            data-active={isActive}
            {...props}
          />
        }
      >
        {children}
      </Button>
    </div>
  )
}

function PaginationPrevious({
  className,
  text = "Previous",
  ...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
  return (
    <PaginationLink
      aria-label="Go to previous page"
      size="default"
      className={cn("pl-2.5!", className)}
      {...props}
    >
      <ChevronLeftIcon data-icon="inline-start" />
      <span className="hidden sm:block">{text}</span>
    </PaginationLink>
  )
}

function PaginationNext({
  className,
  text = "Next",
  ...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
  return (
    <PaginationLink
      aria-label="Go to next page"
      size="default"
      className={cn("pr-2.5!", className)}
      {...props}
    >
      <span className="hidden sm:block">{text}</span>
      <ChevronRightIcon data-icon="inline-end" />
    </PaginationLink>
  )
}

function PaginationEllipsis({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      aria-hidden
      data-slot="pagination-ellipsis"
      className={cn(
        "flex size-9 items-center justify-center text-muted-foreground [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <MoreHorizontalIcon />
      <span className="sr-only">More pages</span>
    </span>
  )
}

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
}
