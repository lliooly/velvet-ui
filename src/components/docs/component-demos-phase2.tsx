"use client"

import * as React from "react"
import {
  CalendarIcon,
  CopyIcon,
  CreditCardIcon,
  KeyboardIcon,
  LayersIcon,
  LogOutIcon,
  PaletteIcon,
  SearchIcon,
  SettingsIcon,
  SparklesIcon,
  Trash2Icon,
  UserIcon,
} from "lucide-react"

import type { Phase2Slug } from "@/data/components-phase2"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command"
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

function DialogDemo() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>
        Edit Profile
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit profile</DialogTitle>
          <DialogDescription>
            Update your display name and motion preferences. Changes take effect
            immediately.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-foreground">Name</label>
            <Input defaultValue="Velvet Designer" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-foreground">Email</label>
            <Input defaultValue="hello@velvet-ui.dev" />
          </div>
        </div>
        <DialogFooter showCloseButton>
          <Button>Save changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function AlertDialogDemo() {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="destructive" />}>
        <Trash2Icon data-icon="inline-start" />
        Delete Workspace
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this workspace?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. All components, tokens, and registry
            snapshots will be permanently removed.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive">Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function SheetDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {(["right", "left", "top", "bottom"] as const).map((side) => (
        <Sheet key={side}>
          <SheetTrigger render={<Button variant="outline" />}>
            {side.charAt(0).toUpperCase() + side.slice(1)}
          </SheetTrigger>
          <SheetContent side={side}>
            <SheetHeader>
              <SheetTitle>Frosted Sheet ({side})</SheetTitle>
              <SheetDescription>
                Slides smoothly from the {side} edge with Q-elastic spring
                physics and frosted glass blur.
              </SheetDescription>
            </SheetHeader>
            <div className="flex flex-col gap-4 px-6">
              <div className="flex items-center justify-between text-sm">
                <span>Frosted glass sheen</span>
                <Switch defaultChecked />
              </div>
              <div className="flex flex-col gap-2">
                <span className="text-xs font-medium text-muted-foreground">
                  Spring intensity
                </span>
                <Slider defaultValue={70} formatValue={(v) => `${v}%`} />
              </div>
            </div>
            <SheetFooter>
              <Button>Apply Settings</Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      ))}
    </div>
  )
}

function DrawerDemo() {
  const [intensity, setIntensity] = React.useState(68)

  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="outline" />}>
        Open Swipeable Drawer
      </DrawerTrigger>
      <DrawerContent className="mx-auto max-w-lg">
        <DrawerHeader>
          <DrawerTitle>Liquid Glass Drawer</DrawerTitle>
          <DrawerDescription>
            Drag downward on the handle or panel to dismiss smoothly, or release
            to spring back.
          </DrawerDescription>
        </DrawerHeader>
        <div className="flex flex-col gap-4 p-6">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium">Blur intensity</span>
            <span className="font-mono text-muted-foreground tabular-nums">
              {intensity}%
            </span>
          </div>
          <Slider
            value={intensity}
            onValueChange={(v) => setIntensity(v as number)}
            formatValue={(v) => `${v}%`}
          />
        </div>
        <DrawerFooter>
          <DrawerClose render={<Button />}>Done</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

function PopoverDemo() {
  const [stiffness, setStiffness] = React.useState(150)

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {(["top", "bottom", "left", "right"] as const).map((side) => (
        <Popover key={side}>
          <PopoverTrigger render={<Button variant="outline" size="sm" />}>
            Popover ({side})
          </PopoverTrigger>
          <PopoverContent side={side} className="w-76">
            <PopoverHeader>
              <PopoverTitle>Motion Tuning</PopoverTitle>
              <PopoverDescription>
                Direction-aware frosted popover anchored to {side}.
              </PopoverDescription>
            </PopoverHeader>
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium">Stiffness</span>
                <span className="font-mono text-muted-foreground tabular-nums">
                  {stiffness}
                </span>
              </div>
              <Slider
                min={80}
                max={300}
                value={stiffness}
                onValueChange={(v) => setStiffness(v as number)}
              />
            </div>
          </PopoverContent>
        </Popover>
      ))}
    </div>
  )
}

function TooltipDemo() {
  return (
    <TooltipProvider>
      <div className="flex flex-wrap items-center justify-center gap-3">
        {(["top", "bottom", "left", "right"] as const).map((side) => (
          <Tooltip key={side}>
            <TooltipTrigger render={<Button variant="outline" size="sm" />}>
              Hover {side}
            </TooltipTrigger>
            <TooltipContent side={side}>
              Frosted tooltip on {side}
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  )
}

function HoverCardDemo() {
  return (
    <HoverCard>
      <HoverCardTrigger render={<Button variant="outline" />}>
        <SparklesIcon data-icon="inline-start" />
        @velvet-ui
      </HoverCardTrigger>
      <HoverCardContent className="w-80">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <SparklesIcon className="size-4" />
              </span>
              <div className="flex flex-col">
                <span className="text-sm font-semibold">Velvet UI</span>
                <span className="text-xs text-muted-foreground">
                  @velvet-ui
                </span>
              </div>
            </div>
            <Badge variant="secondary">base-luma</Badge>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Motion-crafted shadcn/ui components built on Base UI primitives with
            Apple Liquid Glass spring elasticity and frosted surfaces.
          </p>
        </div>
      </HoverCardContent>
    </HoverCard>
  )
}

function DropdownMenuDemo() {
  const [showSheen, setShowSheen] = React.useState(true)
  const [reduced, setReduced] = React.useState(false)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>
        Open Menu
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Workspace</DropdownMenuLabel>
          <DropdownMenuItem>
            <UserIcon />
            Profile
            <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem>
            <CreditCardIcon />
            Billing
            <DropdownMenuShortcut>⌘B</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem>
            <KeyboardIcon />
            Shortcuts
            <DropdownMenuShortcut>⌘K</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuCheckboxItem
            checked={showSheen}
            onCheckedChange={setShowSheen}
          >
            Pointer sheen
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem
            checked={reduced}
            onCheckedChange={setReduced}
          >
            Reduced motion
          </DropdownMenuCheckboxItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <PaletteIcon />
            Theme Preset
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>Luma (Frosted)</DropdownMenuItem>
            <DropdownMenuItem>Nova (Crisp)</DropdownMenuItem>
            <DropdownMenuItem>Vega (Minimal)</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuItem variant="destructive">
            <LogOutIcon />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function ContextMenuDemo() {
  const [showGrid, setShowGrid] = React.useState(true)

  return (
    <ContextMenu>
      <ContextMenuTrigger className="flex h-36 w-full max-w-sm cursor-context-menu flex-col items-center justify-center gap-1 rounded-3xl border border-dashed border-border bg-background/60 text-sm text-muted-foreground backdrop-blur-sm transition-colors hover:bg-muted/30">
        <span className="font-medium text-foreground">
          Right-click anywhere here
        </span>
        <span className="text-xs">
          Inspect the frosted menu &amp; gliding hover highlight
        </span>
      </ContextMenuTrigger>
      <ContextMenuContent className="w-52">
        <ContextMenuGroup>
          <ContextMenuLabel>Layer Actions</ContextMenuLabel>
          <ContextMenuItem>
            <CopyIcon />
            Duplicate
            <ContextMenuShortcut>⌘D</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem>
            <LayersIcon />
            Bring to Front
            <ContextMenuShortcut>⌘]</ContextMenuShortcut>
          </ContextMenuItem>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuGroup>
          <ContextMenuCheckboxItem
            checked={showGrid}
            onCheckedChange={setShowGrid}
          >
            Show dot grid
          </ContextMenuCheckboxItem>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuGroup>
          <ContextMenuItem variant="destructive">
            <Trash2Icon />
            Delete Layer
            <ContextMenuShortcut>⌫</ContextMenuShortcut>
          </ContextMenuItem>
        </ContextMenuGroup>
      </ContextMenuContent>
    </ContextMenu>
  )
}

const SPRING_ITEMS = [
  { label: "Select a spring...", value: null },
  { label: "Gentle (Q-elastic)", value: "gentle" },
  { label: "Velvet (Balanced)", value: "velvet" },
  { label: "Snappy (Crisp)", value: "snappy" },
  { label: "Micro (Fast)", value: "micro" },
]

function SelectDemo() {
  const [value, setValue] = React.useState<string | null>("gentle")

  return (
    <Select
      items={SPRING_ITEMS}
      value={value}
      onValueChange={(v) => setValue(v)}
    >
      <SelectTrigger className="w-56">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Spring Presets</SelectLabel>
          {SPRING_ITEMS.filter((item) => item.value !== null).map((item) => (
            <SelectItem key={item.value} value={item.value!}>
              {item.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}

const FRAMEWORKS = [
  "Next.js",
  "Vite",
  "Astro",
  "TanStack Start",
  "React Router",
  "Remix",
]

function ComboboxDemo() {
  return (
    <Combobox items={FRAMEWORKS}>
      <ComboboxInput
        placeholder="Search framework..."
        showClear
        className="w-64"
      />
      <ComboboxContent>
        <ComboboxEmpty>No framework found.</ComboboxEmpty>
        <ComboboxList>
          {(item) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}

function CommandDemo() {
  return (
    <Command className="w-full max-w-md">
      <CommandInput placeholder="Type a command or search..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Suggestions">
          <CommandItem>
            <CalendarIcon />
            <span>Schedule Review</span>
            <CommandShortcut>⌘E</CommandShortcut>
          </CommandItem>
          <CommandItem>
            <SparklesIcon />
            <span>Open Motion Lab</span>
            <CommandShortcut>⌘M</CommandShortcut>
          </CommandItem>
          <CommandItem>
            <SearchIcon />
            <span>Search Registry</span>
            <CommandShortcut>⌘K</CommandShortcut>
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Settings">
          <CommandItem>
            <UserIcon />
            <span>Profile</span>
          </CommandItem>
          <CommandItem>
            <SettingsIcon />
            <span>Preferences</span>
            <CommandShortcut>⌘,</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  )
}

function CommandDialogDemo() {
  const [open, setOpen] = React.useState(false)

  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button variant="outline">
          <SearchIcon data-icon="inline-start" />
          Open Command Palette
        </Button>
      }
    >
      <Command>
        <CommandInput placeholder="Type a command or search..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Quick Actions">
            <CommandItem onSelect={() => setOpen(false)}>
              <SparklesIcon />
              <span>Inspect Motion Core</span>
            </CommandItem>
            <CommandItem onSelect={() => setOpen(false)}>
              <PaletteIcon />
              <span>Switch Theme</span>
            </CommandItem>
            <CommandItem onSelect={() => setOpen(false)}>
              <SettingsIcon />
              <span>Open Settings</span>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  )
}

export function ComponentPrimaryDemoPhase2({ slug }: { slug: Phase2Slug }) {
  switch (slug) {
    case "dialog":
      return <DialogDemo />
    case "alert-dialog":
      return <AlertDialogDemo />
    case "sheet":
      return <SheetDemo />
    case "drawer":
      return <DrawerDemo />
    case "popover":
      return <PopoverDemo />
    case "tooltip":
      return <TooltipDemo />
    case "hover-card":
      return <HoverCardDemo />
    case "dropdown-menu":
      return <DropdownMenuDemo />
    case "context-menu":
      return <ContextMenuDemo />
    case "select":
      return <SelectDemo />
    case "combobox":
      return <ComboboxDemo />
    case "command":
      return <CommandDemo />
  }
}

export function ComponentExampleDemoPhase2({
  exampleId,
}: {
  exampleId: string
}) {
  switch (exampleId) {
    case "command-dialog":
      return <CommandDialogDemo />
    default:
      return null
  }
}
