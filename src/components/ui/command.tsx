"use client"

import * as React from "react"
import { Command as CommandPrimitive } from "cmdk"
import { CheckIcon, SearchIcon } from "lucide-react"
import { LayoutGroup, motion } from "motion/react"

import {
  isTouchPointer,
  useVelvetLayoutEnabled,
  useVelvetMotion,
  useVelvetSpring,
} from "@/lib/motion"
import { cn } from "@/lib/utils"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { InputGroup, InputGroupAddon } from "@/components/ui/input-group"

interface CommandHoverContextValue {
  layoutId: string
  activeId: string | null
  setActiveId: (id: string | null) => void
  enableLayout: boolean
  isStatic: boolean
}

const CommandHoverContext = React.createContext<CommandHoverContextValue>({
  layoutId: "command-hover",
  activeId: null,
  setActiveId: () => {},
  enableLayout: false,
  isStatic: false,
})

function Command({
  className,
  disableMotion = false,
  ...props
}: React.ComponentProps<typeof CommandPrimitive> & {
  disableMotion?: boolean
}) {
  const { disabled: globalDisabled } = useVelvetMotion()
  const layoutEnabled = useVelvetLayoutEnabled(disableMotion)
  const layoutId = React.useId()
  const [activeId, setActiveId] = React.useState<string | null>(null)
  const [interacted, setInteracted] = React.useState(false)
  const isStatic = disableMotion || globalDisabled

  return (
    <LayoutGroup id={`command-group-${layoutId}`} inherit={false}>
      <CommandHoverContext.Provider
        value={{
          layoutId,
          activeId,
          setActiveId,
          enableLayout: layoutEnabled && interacted,
          isStatic,
        }}
      >
        <CommandPrimitive
          data-slot="command"
          onPointerMove={(e) => {
            if (!isTouchPointer(e) && !interacted && layoutEnabled) {
              setInteracted(true)
            }
          }}
          onPointerLeave={() => setActiveId(null)}
          onKeyDown={(e) => {
            if (
              (e.key === "ArrowDown" || e.key === "ArrowUp") &&
              layoutEnabled
            ) {
              setInteracted(true)
            }
            props.onKeyDown?.(e)
          }}
          className={cn(
            "flex size-full flex-col overflow-hidden rounded-4xl bg-popover/84 p-1.5 text-popover-foreground shadow-[0_18px_44px_-10px_rgba(0,0,0,0.18)] ring-1 ring-foreground/8 backdrop-blur-lg dark:bg-popover/80 dark:ring-white/12 in-data-[slot=dialog-content]:rounded-none in-data-[slot=dialog-content]:bg-transparent in-data-[slot=dialog-content]:shadow-none in-data-[slot=dialog-content]:ring-0 in-data-[slot=dialog-content]:backdrop-blur-none",
            className
          )}
          {...props}
        />
      </CommandHoverContext.Provider>
    </LayoutGroup>
  )
}

function CommandDialog({
  title = "Command Palette",
  description = "Search for a command to run...",
  trigger,
  children,
  className,
  showCloseButton = false,
  ...props
}: Omit<React.ComponentProps<typeof Dialog>, "children"> & {
  title?: string
  description?: string
  trigger?: React.ReactElement
  className?: string
  showCloseButton?: boolean
  children: React.ReactNode
}) {
  return (
    <Dialog {...props}>
      {trigger ? <DialogTrigger render={trigger} /> : null}
      <DialogContent
        className={cn("overflow-hidden p-0 sm:max-w-lg", className)}
        showCloseButton={showCloseButton}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  )
}

function CommandInput({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Input>) {
  return (
    <div data-slot="command-input-wrapper" className="p-1 pb-0">
      <InputGroup className="h-9 rounded-[15px] bg-input/50 backdrop-blur-md">
        <CommandPrimitive.Input
          data-slot="command-input"
          className={cn(
            "w-full text-sm outline-hidden disabled:cursor-not-allowed disabled:opacity-50",
            className
          )}
          {...props}
        />
        <InputGroupAddon>
          <SearchIcon className="size-4 shrink-0 opacity-50" />
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}

function CommandList({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <motion.div
      layoutScroll
      className={cn(
        "no-scrollbar max-h-72 scroll-py-1 overflow-x-hidden overflow-y-auto outline-none",
        className
      )}
    >
      <CommandPrimitive.List
        data-slot="command-list"
        className="outline-none"
        {...props}
      >
        {children}
      </CommandPrimitive.List>
    </motion.div>
  )
}

function CommandEmpty({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className={cn("py-6 text-center text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

function CommandGroup({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn(
        "overflow-hidden p-1.5 text-foreground **:[[cmdk-group-heading]]:px-3 **:[[cmdk-group-heading]]:py-2 **:[[cmdk-group-heading]]:text-xs **:[[cmdk-group-heading]]:font-medium **:[[cmdk-group-heading]]:text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

function CommandSeparator({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Separator>) {
  return (
    <CommandPrimitive.Separator
      data-slot="command-separator"
      className={cn("my-1.5 h-px bg-border/50", className)}
      {...props}
    />
  )
}

function CommandItem({
  className,
  children,
  onPointerMove,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Item>) {
  const itemId = React.useId()
  const { layoutId, activeId, setActiveId, enableLayout, isStatic } =
    React.useContext(CommandHoverContext)
  const gentle = useVelvetSpring("gentle")
  const itemRef = React.useRef<HTMLDivElement | null>(null)
  const [isSelected, setIsSelected] = React.useState(false)

  React.useEffect(() => {
    const el = itemRef.current
    if (!el) return
    const sync = () => setIsSelected(el.getAttribute("data-selected") === "true")
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(el, {
      attributes: true,
      attributeFilter: ["data-selected"],
    })
    return () => observer.disconnect()
  }, [])

  const showPill = activeId ? activeId === itemId : isSelected

  return (
    <CommandPrimitive.Item
      ref={itemRef}
      data-slot="command-item"
      onPointerMove={(e) => {
        if (!isTouchPointer(e)) {
          setActiveId(itemId)
        }
        onPointerMove?.(e)
      }}
      className={cn(
        "group/command-item relative flex cursor-default items-center gap-2 rounded-[13px] px-3 py-2 text-sm font-medium whitespace-nowrap outline-hidden select-none data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 data-selected:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 data-selected:*:[svg]:text-foreground",
        className
      )}
      {...props}
    >
      {showPill ? (
        <motion.span
          layoutId={
            !isStatic && enableLayout ? `command-pill-${layoutId}` : undefined
          }
          transition={isStatic ? { duration: 0 } : gentle}
          className="pointer-events-none absolute inset-0 rounded-[inherit] bg-accent/90"
        />
      ) : null}
      <span className="relative z-10 flex w-full items-center gap-2">
        {children}
        <CheckIcon className="ml-auto opacity-0 group-has-data-[slot=command-shortcut]/command-item:hidden group-data-[checked=true]/command-item:opacity-100" />
      </span>
    </CommandPrimitive.Item>
  )
}

function CommandShortcut({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="command-shortcut"
      className={cn(
        "ml-auto text-xs tracking-widest text-muted-foreground group-data-selected/command-item:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
}
